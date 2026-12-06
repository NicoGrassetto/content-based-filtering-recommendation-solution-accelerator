import re
from collections.abc import Iterable
from typing import Annotated, TypeVar
from uuid import UUID, uuid4

from fastapi import APIRouter, FastAPI, HTTPException, Query, Response, status
from pydantic import BaseModel, ConfigDict, Field, JsonValue, with_config
from typing_extensions import TypedDict

app = FastAPI(
    title="Job Search Engine API",
    description="The /api/v1 routes store data in memory for local development. "
    "Data resets when the app restarts.",
)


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


api = APIRouter(prefix="/api/v1")
Limit = Annotated[int, Query(ge=1, le=100)]
T = TypeVar("T")


class UserInput(BaseModel, extra="forbid"):
    attributes: dict[str, JsonValue] = Field(default_factory=dict)
    preferences: list[str] = Field(default_factory=list)


class User(UserInput):
    id: UUID


class ItemInput(BaseModel, extra="forbid"):
    type: str
    content: str
    attributes: dict[str, JsonValue] = Field(default_factory=dict)


class Item(ItemInput):
    id: UUID


@with_config(ConfigDict(extra="forbid"))
class ItemPatch(TypedDict, total=False):
    type: str
    content: str
    attributes: dict[str, JsonValue]


class RecommendationInput(BaseModel, extra="forbid"):
    user_id: UUID | None = None
    context: str | None = None


class RankingInput(RecommendationInput):
    item_ids: list[UUID]


class Match(BaseModel):
    item_id: UUID
    score: int


users: dict[UUID, User] = {}
items: dict[UUID, Item] = {}


def get_or_404(store: dict[UUID, T], record_id: UUID) -> T:
    try:
        return store[record_id]
    except KeyError:
        raise HTTPException(404, f"No record found with ID {record_id}.") from None


@api.post("/users", status_code=201)
async def create_user(body: UserInput) -> User:
    user = User(id=uuid4(), **body.model_dump())
    users[user.id] = user
    return user


@api.get("/users/{user_id}")
async def get_user(user_id: UUID) -> User:
    return get_or_404(users, user_id)


@api.patch("/users/{user_id}")
async def update_user(user_id: UUID, body: UserInput) -> User:
    user = get_or_404(users, user_id).model_copy(
        update=body.model_dump(exclude_unset=True)
    )
    users[user_id] = user
    return user


@api.delete("/users/{user_id}", status_code=204, response_class=Response)
async def delete_user(user_id: UUID) -> None:
    get_or_404(users, user_id)
    del users[user_id]


@api.post("/items", status_code=201)
async def create_item(body: ItemInput) -> Item:
    item = Item(id=uuid4(), **body.model_dump())
    items[item.id] = item
    return item


@api.get("/items")
async def list_items(
    q: str = "",
    item_type: Annotated[str | None, Query(alias="type")] = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Limit = 20,
) -> list[Item]:
    query = q.casefold()
    matches = [
        item
        for item in items.values()
        if (item_type is None or item.type == item_type)
        and query in item.content.casefold()
    ]
    return matches[offset : offset + limit]


@api.get("/items/{item_id}")
async def get_item(item_id: UUID) -> Item:
    return get_or_404(items, item_id)


@api.patch("/items/{item_id}")
async def update_item(item_id: UUID, body: ItemPatch) -> Item:
    item = get_or_404(items, item_id).model_copy(update=body)
    items[item_id] = item
    return item


@api.delete("/items/{item_id}", status_code=204, response_class=Response)
async def delete_item(item_id: UUID) -> None:
    get_or_404(items, item_id)
    del items[item_id]


def query_text(body: RecommendationInput) -> str:
    if body.user_id is not None and body.context is None:
        return " ".join(get_or_404(users, body.user_id).preferences)
    if body.context is not None and body.user_id is None:
        return body.context
    raise HTTPException(422, "Provide exactly one of user_id or context.")


def terms(text: str) -> set[str]:
    return set(re.findall(r"\w+", text.casefold()))


def rank_items(text: str, candidates: Iterable[Item]) -> list[Match]:
    query = terms(text)
    matches = [
        Match(item_id=item.id, score=len(query & terms(item.content)))
        for item in candidates
    ]
    return sorted(matches, key=lambda match: match.score, reverse=True)


def top_matches(text: str, candidates: Iterable[Item], limit: int) -> list[Match]:
    return [match for match in rank_items(text, candidates) if match.score > 0][:limit]


@api.post("/recommendations")
async def recommend(body: RecommendationInput, limit: Limit = 10) -> list[Match]:
    """Find items matching either a user's preferences or plain-text context."""
    return top_matches(query_text(body), items.values(), limit)


@api.post("/rankings")
async def rank(body: RankingInput) -> list[Match]:
    """Rank the supplied items using either user_id or context, not both."""
    candidates = (get_or_404(items, item_id) for item_id in dict.fromkeys(body.item_ids))
    return rank_items(query_text(body), candidates)


@api.get("/items/{item_id}/similar")
async def similar_items(item_id: UUID, limit: Limit = 10) -> list[Match]:
    seed = get_or_404(items, item_id)
    candidates = (item for item in items.values() if item.id != item_id)
    return top_matches(seed.content, candidates, limit)


app.include_router(api)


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