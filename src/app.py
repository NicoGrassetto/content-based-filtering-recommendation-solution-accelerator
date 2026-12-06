from fastapi import FastAPI, HTTPException, status

app = FastAPI(title="Job Search Engine API")


@app.get("/jobs/", tags=["jobs"])
async def list_jobs():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Listing jobs is not implemented yet.",
    )


@app.post("/jobs", tags=["jobs"])
async def create_job():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Creating jobs is not implemented yet.",
    )


@app.get("/jobs/recommendations", tags=["jobs"])
async def get_job_recommendations():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Job recommendations are not implemented yet.",
    )


@app.put("/jobs/{id}", tags=["jobs"])
async def update_job(id: str):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Updating jobs is not implemented yet.",
    )


@app.delete("/jobs/{id}", tags=["jobs"])
async def delete_job(id: str):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Deleting jobs is not implemented yet.",
    )


@app.get("/profiles/", tags=["profiles"])
async def list_profiles():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Listing profiles is not implemented yet.",
    )


@app.post("/profiles", tags=["profiles"])
async def create_profile():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Creating profiles is not implemented yet.",
    )


@app.get("/profiles/recommendations", tags=["profiles"])
async def get_profile_recommendations():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Profile recommendations are not implemented yet.",
    )


@app.put("/profiles/{id}", tags=["profiles"])
async def update_profile(id: str):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Updating profiles is not implemented yet.",
    )


@app.delete("/profiles/{id}", tags=["profiles"])
async def delete_profile(id: str):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Deleting profiles is not implemented yet.",
    )


# Disabled by request. Replace the corresponding live 501 handlers when enabling;
# do not register these routes alongside the existing handlers.
# BEGIN DISABLED CODE
# import logging
# from typing import Annotated, Literal
# from uuid import UUID
#
# from fastapi import File, Form, Query, UploadFile
# from pydantic import BaseModel
#
# from src.engine import Recommendation, recommend_jobs
# from src.index import request_indexing, upload_job_document
#
#
# logger = logging.getLogger(__name__)
# MAX_DOCUMENT_BYTES = 16 * 1024 * 1024
# SUPPORTED_EXTENSIONS = {
#     "pdf", "jpeg", "jpg", "png", "bmp", "heif", "tiff",
#     "docx", "xlsx", "pptx", "html", "txt", "md", "rtf", "eml",
# }
#
#
# class UploadAccepted(BaseModel):
#     item_id: UUID
#     blob_name: str
#     indexing_status: Literal["pending"] = "pending"
#     indexing_trigger: Literal["requested", "already_running"]
#
#
# @app.post("/jobs", tags=["jobs"], status_code=202, response_model=UploadAccepted)
# def create_job(
#     item_id: Annotated[UUID, Form()],
#     document: Annotated[UploadFile, File()],
# ) -> UploadAccepted:
#     from azure.core.exceptions import AzureError, ResourceExistsError
#
#     filename = (document.filename or "").replace("\\", "/").rsplit("/", 1)[-1]
#     if "." not in filename or filename.rsplit(".", 1)[-1].lower() not in SUPPORTED_EXTENSIONS:
#         raise HTTPException(status_code=415, detail="Upload a supported document, such as PDF, DOCX, TXT, or PNG.")
#     document.file.seek(0, 2)
#     size = document.file.tell()
#     document.file.seek(0)
#     if size == 0:
#         raise HTTPException(status_code=400, detail="The uploaded document is empty.")
#     if size > MAX_DOCUMENT_BYTES:
#         raise HTTPException(status_code=413, detail="The document exceeds the 16 MiB upload limit.")
#     try:
#         blob_name = upload_job_document(
#             item_id, document.file, filename,
#             document.content_type or "application/octet-stream",
#         )
#     except ResourceExistsError as error:
#         raise HTTPException(
#             status_code=409,
#             detail="This document is already uploaded. Check its indexing status rather than uploading it again.",
#         ) from error
#     except AzureError as error:
#         logger.exception("Document upload failed for item %s", item_id)
#         raise HTTPException(status_code=502, detail="Blob upload failed; the document was not accepted.") from error
#     try:
#         indexing_trigger = request_indexing()
#     except AzureError as error:
#         logger.exception("Immediate indexing trigger failed for stored item %s", item_id)
#         raise HTTPException(
#             status_code=502,
#             detail={
#                 "item_id": str(item_id),
#                 "blob_name": blob_name,
#                 "upload_status": "stored",
#                 "message": "Immediate indexing failed. Investigate the indexer; the scheduled sweep remains configured.",
#             },
#         ) from error
#     return UploadAccepted(
#         item_id=item_id, blob_name=blob_name, indexing_trigger=indexing_trigger,
#     )
#
#
# @app.get("/jobs/recommendations", tags=["jobs"], response_model=list[Recommendation])
# def get_job_recommendations(
#     profile_text: Annotated[str, Query(min_length=1, max_length=20000)],
#     limit: Annotated[int, Query(ge=1, le=50)] = 10,
# ) -> list[Recommendation]:
#     from azure.core.exceptions import AzureError
#
#     if not profile_text.strip():
#         raise HTTPException(status_code=422, detail="Profile text must not be blank.")
#     try:
#         return recommend_jobs(profile_text, limit)
#     except AzureError as error:
#         logger.exception("Job candidate retrieval failed")
#         raise HTTPException(status_code=502, detail="Search retrieval failed; try again after investigating the service error.") from error
# END DISABLED CODE