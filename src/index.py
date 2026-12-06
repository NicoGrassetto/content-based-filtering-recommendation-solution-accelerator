# Disabled by request. Uncomment only when enabling the upload/retrieval integration.
# BEGIN DISABLED CODE
# import logging
# import os
# from typing import BinaryIO, Literal
# from uuid import UUID
#
# from pydantic import BaseModel, Field
#
#
# logger = logging.getLogger(__name__)
# SEARCH_API_VERSION = "2026-10-01"
#
#
# class SearchChunk(BaseModel):
#     item_id: UUID
#     title: str
#     chunk: str
#     source_path: str
#     score: float = Field(alias="@search.score")
#
#
# def upload_job_document(
#     item_id: UUID, document: BinaryIO, filename: str, content_type: str,
# ) -> str:
#     from azure.identity import DefaultAzureCredential
#     from azure.storage.blob import BlobServiceClient, ContentSettings
#
#     blob_name = f"jobs/{item_id}/{filename}"
#     with DefaultAzureCredential() as credential:
#         with BlobServiceClient(
#             account_url=os.environ["BLOB_ACCOUNT_URL"], credential=credential,
#         ) as client:
#             blob = client.get_blob_client(os.environ["BLOB_CONTAINER"], blob_name)
#             blob.upload_blob(
#                 document,
#                 overwrite=False,
#                 metadata={"item_id": str(item_id), "item_type": "job"},
#                 content_settings=ContentSettings(content_type=content_type),
#             )
#     return blob_name
#
#
# def request_indexing() -> Literal["requested", "already_running"]:
#     from azure.core.exceptions import HttpResponseError
#     from azure.identity import DefaultAzureCredential
#     from azure.search.documents.indexes import SearchIndexerClient
#
#     indexer_name = os.environ["SEARCH_INDEXER_NAME"]
#     with DefaultAzureCredential() as credential:
#         with SearchIndexerClient(
#             endpoint=os.environ["SEARCH_ENDPOINT"],
#             credential=credential,
#             api_version=SEARCH_API_VERSION,
#         ) as client:
#             try:
#                 client.run_indexer(indexer_name)
#             except HttpResponseError as error:
#                 if error.status_code != 409:
#                     raise
#                 logger.info(
#                     "Indexer %s is already running; the scheduled sweep will pick up pending uploads.",
#                     indexer_name,
#                 )
#                 return "already_running"
#     return "requested"
#
#
# def search_job_chunks(profile_text: str, candidate_count: int) -> list[SearchChunk]:
#     from azure.identity import DefaultAzureCredential
#     from azure.search.documents import SearchClient
#     from azure.search.documents.models import VectorizableTextQuery
#
#     with DefaultAzureCredential() as credential:
#         with SearchClient(
#             endpoint=os.environ["SEARCH_ENDPOINT"],
#             index_name=os.environ["SEARCH_INDEX_NAME"],
#             credential=credential,
#             api_version=SEARCH_API_VERSION,
#         ) as client:
#             results = client.search(
#                 search_text=profile_text,
#                 vector_queries=[VectorizableTextQuery(
#                     text=profile_text,
#                     fields="text_vector",
#                     k_nearest_neighbors=candidate_count,
#                 )],
#                 filter="item_type eq 'job'",
#                 select=["item_id", "title", "chunk", "source_path"],
#                 top=candidate_count,
#             )
#             return [SearchChunk.model_validate(hit) for hit in results]
# END DISABLED CODE