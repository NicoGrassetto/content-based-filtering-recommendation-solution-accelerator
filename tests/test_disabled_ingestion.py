import ast
import io
import json
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from src.app import app as scaffold_app


ROOT = Path(__file__).resolve().parents[1]


def load_disabled(relative_path: Path, name: str, **bindings) -> types.ModuleType:
    path = ROOT / relative_path
    block = path.read_text(encoding="utf-8").split("# BEGIN DISABLED CODE\n", 1)[1]
    block = block.split("# END DISABLED CODE", 1)[0]
    source = "\n".join(line.removeprefix("# ") if line != "#" else "" for line in block.splitlines())
    module = types.ModuleType(name)
    module.__dict__.update(bindings)
    with patch.dict(sys.modules, {name: module}):
        exec(compile(source, str(path), "exec"), module.__dict__)
    return module


class AzureError(Exception):
    pass


class ResourceExistsError(AzureError):
    pass


class HttpResponseError(AzureError):
    def __init__(self, status_code: int):
        super().__init__(f"HTTP {status_code}")
        self.status_code = status_code


def azure_stubs() -> dict[str, types.ModuleType]:
    names = [
        "azure", "azure.core", "azure.core.exceptions", "azure.identity",
        "azure.search", "azure.search.documents", "azure.search.documents.indexes",
    ]
    modules = {name: types.ModuleType(name) for name in names}
    modules["azure.core.exceptions"].AzureError = AzureError
    modules["azure.core.exceptions"].ResourceExistsError = ResourceExistsError
    modules["azure.core.exceptions"].HttpResponseError = HttpResponseError
    modules["azure.identity"].DefaultAzureCredential = MagicMock()
    modules["azure.search.documents.indexes"].SearchIndexerClient = MagicMock()
    return modules


class DisabledIngestionTests(unittest.TestCase):
    def setUp(self):
        self.index = load_disabled(Path("src") / "index.py", "disabled_index")
        with patch.dict(sys.modules, {"src.index": self.index}):
            self.engine = load_disabled(Path("src") / "engine.py", "disabled_engine")
        with patch.dict(sys.modules, {"src.index": self.index, "src.engine": self.engine}):
            self.api = load_disabled(
                Path("src") / "app.py", "disabled_app", app=FastAPI(), HTTPException=HTTPException,
            )
        self.hook = load_disabled(Path("infra") / "hooks" / "configure-search.py", "disabled_hook")
        self.config = self.hook.PipelineConfig(
            search_endpoint="https://example.search.windows.net",
            storage_resource_id="/subscriptions/example/resourceGroups/example/providers/Microsoft.Storage/storageAccounts/example",
            container_name="source-files",
            foundry_endpoint="https://example.services.ai.azure.com",
            embedding_deployment="embedding-test",
            embedding_model="text-embedding-3-large",
            embedding_dimensions=3072,
            chat_deployment="vision-test",
            chat_model="gpt-4.1-mini",
            index_name="custom-chunks",
            indexer_name="custom-indexer",
            indexer_interval="PT5M",
            chunk_tokens=700,
        )

    def test_disabled_files_are_inert_and_routes_still_return_501(self):
        for path in [Path("src") / "index.py", Path("src") / "engine.py", Path("infra") / "hooks" / "configure-search.py"]:
            self.assertEqual(ast.parse((ROOT / path).read_text()).body, [])
        with TestClient(scaffold_app) as client:
            self.assertEqual(client.post("/jobs").status_code, 501)
            self.assertEqual(client.get("/jobs/recommendations").status_code, 501)

    def test_pipeline_keeps_model_configuration_and_item_mappings_consistent(self):
        pipeline = self.hook.build_pipeline(self.config)
        index = pipeline["indexes/custom-chunks"]
        skills = pipeline["skillsets/custom-chunks-skills"]
        indexer = pipeline["indexers/custom-indexer"]
        vector = next(field for field in index["fields"] if field["name"] == "text_vector")
        self.assertEqual(vector["dimensions"], skills["skills"][1]["dimensions"])
        self.assertEqual(
            index["vectorSearch"]["vectorizers"][0]["azureOpenAIParameters"],
            {key: skills["skills"][1][key] for key in ["resourceUri", "deploymentId", "modelName"]},
        )
        selector = skills["indexProjections"]["selectors"][0]
        self.assertEqual(selector["targetIndexName"], indexer["targetIndexName"])
        self.assertEqual(selector["parentKeyFieldName"], "parent_id")
        self.assertNotIn("parent_id", [mapping["name"] for mapping in selector["mappings"]])
        self.assertIn({"name": "item_id", "source": "/document/item_id"}, selector["mappings"])
        self.assertEqual(skills["skills"][0]["modelDeployment"], self.config.chat_deployment)
        self.assertEqual(skills["skills"][0]["chunkingProperties"]["maximumLength"], 700)
        source = pipeline["datasources/custom-chunks-source"]
        self.assertEqual(source["credentials"]["connectionString"], f"ResourceId={self.config.storage_resource_id};")
        self.assertIn("dataDeletionDetectionPolicy", source)
        json.dumps(pipeline)

    def test_setup_stops_and_exposes_service_error(self):
        modules = azure_stubs()
        error = HTTPError("https://example", 403, "Forbidden", {}, io.BytesIO(b"Missing Search permission"))
        with patch.dict(sys.modules, modules), patch.object(
            self.hook, "urlopen", side_effect=error,
        ) as send:
            with self.assertRaisesRegex(RuntimeError, "indexes/custom-chunks.*403.*Missing Search permission"):
                self.hook.apply_pipeline(self.config)
        self.assertEqual(send.call_count, 1)

    def test_ranker_uses_best_chunk_per_item_and_orders_items(self):
        chunks = [
            self.index.SearchChunk.model_validate({
                "item_id": str(UUID(int=item)), "title": f"Item {item}",
                "chunk": snippet, "source_path": "https://example/source",
                "@search.score": score,
            })
            for item, score, snippet in [(1, 0.2, "weak"), (2, 0.7, "second"), (1, 0.9, "best")]
        ]
        result = self.engine.rank_items(chunks, 2)
        self.assertEqual([item.item_id for item in result], [UUID(int=1), UUID(int=2)])
        self.assertEqual(result[0].snippet, "best")
        self.assertEqual(len(self.engine.rank_items(chunks, 1)), 1)
        self.assertEqual(self.engine.rank_items([], 10), [])

    def test_upload_validation_prevents_storage_calls(self):
        with TestClient(self.api.app) as client, patch.dict(sys.modules, azure_stubs()), patch.object(
            self.api, "upload_job_document",
        ) as upload:
            for filename, content, expected in [
                ("source.exe", b"content", 415), ("source.pdf", b"", 400),
                ("source.pdf", b"x" * (self.api.MAX_DOCUMENT_BYTES + 1), 413),
            ]:
                with self.subTest(filename=filename, expected=expected):
                    response = client.post(
                        "/jobs", data={"item_id": str(UUID(int=1))},
                        files={"document": (filename, content, "application/pdf")},
                    )
                    self.assertEqual(response.status_code, expected)
            upload.assert_not_called()

    def test_upload_persists_before_requesting_indexing_and_reports_pending(self):
        calls = []
        with TestClient(self.api.app) as client, patch.dict(sys.modules, azure_stubs()), patch.object(
            self.api, "upload_job_document", side_effect=lambda *args: calls.append("upload") or "stored-source",
        ), patch.object(
            self.api, "request_indexing", side_effect=lambda: calls.append("trigger") or "already_running",
        ):
            response = client.post(
                "/jobs", data={"item_id": str(UUID(int=1))},
                files={"document": ("source.pdf", b"content", "application/pdf")},
            )
        self.assertEqual(calls, ["upload", "trigger"])
        self.assertEqual(response.status_code, 202)
        self.assertEqual(response.json()["indexing_status"], "pending")
        self.assertEqual(response.json()["indexing_trigger"], "already_running")

    def test_trigger_failure_reports_persisted_upload_without_claiming_success(self):
        with TestClient(self.api.app) as client, patch.dict(sys.modules, azure_stubs()), patch.object(
            self.api, "upload_job_document", return_value="stored-source",
        ), patch.object(self.api, "request_indexing", side_effect=AzureError("unavailable")), self.assertLogs(
            self.api.logger, level="ERROR",
        ):
            response = client.post(
                "/jobs", data={"item_id": str(UUID(int=1))},
                files={"document": ("source.pdf", b"content", "application/pdf")},
            )
        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["detail"]["upload_status"], "stored")

    def test_only_concurrent_indexer_conflicts_are_treated_as_already_running(self):
        modules = azure_stubs()
        client = modules["azure.search.documents.indexes"].SearchIndexerClient.return_value.__enter__.return_value
        with patch.dict(sys.modules, modules), patch.dict(
            "os.environ", {"SEARCH_ENDPOINT": "https://example.search.windows.net", "SEARCH_INDEXER_NAME": "custom-indexer"},
        ):
            client.run_indexer.side_effect = HttpResponseError(409)
            with self.assertLogs(self.index.logger, level="INFO"):
                self.assertEqual(self.index.request_indexing(), "already_running")
            client.run_indexer.side_effect = HttpResponseError(403)
            with self.assertRaises(HttpResponseError):
                self.index.request_indexing()


if __name__ == "__main__":
    unittest.main()
