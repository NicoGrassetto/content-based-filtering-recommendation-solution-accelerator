# Disabled by request. Every line below is commented out; running this file does nothing.
# Uncomment only after authorizing Search data-plane operations.
# Creating an enabled indexer starts ingestion and billable enrichment immediately.
# BEGIN DISABLED CODE
# import argparse
# import json
# from dataclasses import dataclass
# from pathlib import Path
# from urllib.error import HTTPError
# from urllib.parse import quote
# from urllib.request import Request, urlopen
#
#
# SEARCH_API_VERSION = "2026-10-01"
#
#
# @dataclass(frozen=True)
# class PipelineConfig:
#     search_endpoint: str
#     storage_resource_id: str
#     container_name: str
#     foundry_endpoint: str
#     embedding_deployment: str
#     embedding_model: str
#     embedding_dimensions: int
#     chat_deployment: str
#     chat_model: str
#     index_name: str
#     indexer_name: str
#     indexer_interval: str
#     chunk_tokens: int
#
#
# def build_pipeline(config: PipelineConfig) -> dict[str, dict]:
#     data_source_name = f"{config.index_name}-source"
#     skillset_name = f"{config.index_name}-skills"
#     embedding_parameters = {
#         "resourceUri": config.foundry_endpoint,
#         "deploymentId": config.embedding_deployment,
#         "modelName": config.embedding_model,
#     }
#     index = {
#         "name": config.index_name,
#         "fields": [
#             {
#                 "name": "chunk_id", "type": "Edm.String", "key": True,
#                 "searchable": True, "analyzer": "keyword",
#             },
#             {"name": "parent_id", "type": "Edm.String", "filterable": True},
#             {"name": "item_id", "type": "Edm.String", "filterable": True},
#             {"name": "item_type", "type": "Edm.String", "filterable": True},
#             {"name": "title", "type": "Edm.String", "searchable": True},
#             {"name": "chunk", "type": "Edm.String", "searchable": True},
#             {"name": "source_path", "type": "Edm.String"},
#             {"name": "page_number_from", "type": "Edm.Int32", "filterable": True},
#             {"name": "page_number_to", "type": "Edm.Int32", "filterable": True},
#             {"name": "image_path", "type": "Edm.String"},
#             {
#                 "name": "text_vector", "type": "Collection(Edm.Single)",
#                 "searchable": True, "retrievable": False, "stored": False,
#                 "dimensions": config.embedding_dimensions,
#                 "vectorSearchProfile": "content-vector-profile",
#             },
#         ],
#         "vectorSearch": {
#             "algorithms": [{"name": "content-hnsw", "kind": "hnsw"}],
#             "profiles": [{
#                 "name": "content-vector-profile",
#                 "algorithm": "content-hnsw",
#                 "vectorizer": "query-vectorizer",
#             }],
#             "vectorizers": [{
#                 "name": "query-vectorizer",
#                 "kind": "azureOpenAI",
#                 "azureOpenAIParameters": embedding_parameters,
#             }],
#         },
#     }
#     data_source = {
#         "name": data_source_name,
#         "type": "azureblob",
#         "credentials": {
#             "connectionString": f"ResourceId={config.storage_resource_id};",
#         },
#         "container": {"name": config.container_name},
#         "dataDeletionDetectionPolicy": {
#             "@odata.type": "#Microsoft.Azure.Search.NativeBlobSoftDeleteDeletionDetectionPolicy",
#         },
#     }
#     skillset = {
#         "name": skillset_name,
#         "cognitiveServices": {
#             "@odata.type": "#Microsoft.Azure.Search.AIServicesByIdentity",
#             "subdomainUrl": config.foundry_endpoint,
#             "identity": None,
#         },
#         "skills": [
#             {
#                 "@odata.type": "#Microsoft.Skills.Util.ContentUnderstandingSkill",
#                 "name": "understand-document",
#                 "context": "/document",
#                 "modelName": config.chat_model,
#                 "modelDeployment": config.chat_deployment,
#                 "chunkingProperties": {
#                     "method": "semantic", "unit": "tokens",
#                     "maximumLength": config.chunk_tokens,
#                 },
#                 "extractionOptions": ["images", "locationMetadata"],
#                 "inputs": [{"name": "file_data", "source": "/document/file_data"}],
#                 "outputs": [
#                     {"name": "text_sections", "targetName": "text_sections"},
#                     {"name": "normalized_images", "targetName": "normalized_images"},
#                 ],
#             },
#             {
#                 "@odata.type": "#Microsoft.Skills.Text.AzureOpenAIEmbeddingSkill",
#                 "name": "embed-chunks",
#                 "context": "/document/text_sections/*",
#                 **embedding_parameters,
#                 "dimensions": config.embedding_dimensions,
#                 "inputs": [{"name": "text", "source": "/document/text_sections/*/content"}],
#                 "outputs": [{"name": "embedding", "targetName": "text_vector"}],
#             },
#         ],
#         "indexProjections": {
#             "selectors": [{
#                 "targetIndexName": config.index_name,
#                 "parentKeyFieldName": "parent_id",
#                 "sourceContext": "/document/text_sections/*",
#                 "mappings": [
#                     {"name": "item_id", "source": "/document/item_id"},
#                     {"name": "item_type", "source": "/document/item_type"},
#                     {"name": "title", "source": "/document/metadata_storage_name"},
#                     {"name": "source_path", "source": "/document/metadata_storage_path"},
#                     {"name": "chunk", "source": "/document/text_sections/*/content"},
#                     {"name": "text_vector", "source": "/document/text_sections/*/text_vector"},
#                     {
#                         "name": "page_number_from",
#                         "source": "/document/text_sections/*/locationMetadata/pageNumberFrom",
#                     },
#                     {
#                         "name": "page_number_to",
#                         "source": "/document/text_sections/*/locationMetadata/pageNumberTo",
#                     },
#                     {"name": "image_path", "source": "/document/text_sections/*/imagePath"},
#                 ],
#             }],
#             "parameters": {"projectionMode": "skipIndexingParentDocuments"},
#         },
#     }
#     indexer = {
#         "name": config.indexer_name,
#         "dataSourceName": data_source_name,
#         "targetIndexName": config.index_name,
#         "skillsetName": skillset_name,
#         "schedule": {"interval": config.indexer_interval},
#         "parameters": {
#             "batchSize": 1,
#             "maxFailedItems": 0,
#             "maxFailedItemsPerBatch": 0,
#             "configuration": {
#                 "dataToExtract": "contentAndMetadata",
#                 "parsingMode": "default",
#                 "allowSkillsetToReadFileData": True,
#             },
#         },
#         "fieldMappings": [{
#             "sourceFieldName": "metadata_storage_path",
#             "targetFieldName": "chunk_id",
#             "mappingFunction": {"name": "base64Encode"},
#         }],
#         "outputFieldMappings": [],
#     }
#     return {
#         f"indexes/{config.index_name}": index,
#         f"datasources/{data_source_name}": data_source,
#         f"skillsets/{skillset_name}": skillset,
#         f"indexers/{config.indexer_name}": indexer,
#     }
#
#
# def apply_pipeline(config: PipelineConfig) -> None:
#     from azure.identity import DefaultAzureCredential
#
#     with DefaultAzureCredential() as credential:
#         for path, body in build_pipeline(config).items():
#             token = credential.get_token("https://search.azure.com/.default").token
#             request = Request(
#                 f"{config.search_endpoint.rstrip('/')}/{quote(path, safe='/')}"
#                 f"?api-version={SEARCH_API_VERSION}",
#                 data=json.dumps(body).encode("utf-8"),
#                 headers={
#                     "Authorization": f"Bearer {token}",
#                     "Content-Type": "application/json",
#                 },
#                 method="PUT",
#             )
#             try:
#                 with urlopen(request, timeout=60) as response:
#                     response.read()
#             except HTTPError as error:
#                 detail = error.read().decode("utf-8", errors="replace")
#                 raise RuntimeError(f"Search setup failed at {path}: HTTP {error.code}: {detail}") from error
#             print(f"Configured {path}")
#
#
# def main() -> None:
#     parser = argparse.ArgumentParser(description="Configure Blob-to-Search ingestion.")
#     parser.add_argument(
#         "--outputs", required=True, type=Path,
#         help="JSON containing the main deployment's properties.outputs object.",
#     )
#     args = parser.parse_args()
#     outputs = json.loads(args.outputs.read_text(encoding="utf-8-sig"))
#     config = PipelineConfig(
#         search_endpoint=outputs["searchEndpoint"]["value"],
#         storage_resource_id=outputs["storageAccountId"]["value"],
#         container_name=outputs["storageSourceContainerName"]["value"],
#         foundry_endpoint=outputs["contentUnderstandingServicesEndpoint"]["value"],
#         embedding_deployment=outputs["foundryEmbeddingDeploymentName"]["value"],
#         embedding_model=outputs["foundryEmbeddingModelName"]["value"],
#         embedding_dimensions=outputs["foundryEmbeddingDimensions"]["value"],
#         chat_deployment=outputs["foundryChatDeploymentName"]["value"],
#         chat_model=outputs["foundryChatModelName"]["value"],
#         index_name=outputs["searchIndexName"]["value"],
#         indexer_name=outputs["searchIndexerName"]["value"],
#         indexer_interval=outputs["searchIndexerInterval"]["value"],
#         chunk_tokens=outputs["searchChunkTokens"]["value"],
#     )
#     apply_pipeline(config)
#
#
# if __name__ == "__main__":
#     main()
# END DISABLED CODE
