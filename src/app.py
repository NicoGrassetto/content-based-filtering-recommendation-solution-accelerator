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