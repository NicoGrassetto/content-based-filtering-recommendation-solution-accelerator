# Disabled by request. This is candidate retrieval, not a learned personalized ranker.
# BEGIN DISABLED CODE
# from collections.abc import Iterable
# from uuid import UUID
#
# from pydantic import BaseModel
#
# from src.index import SearchChunk, search_job_chunks
#
#
# class Recommendation(BaseModel):
#     item_id: UUID
#     title: str
#     score: float
#     snippet: str
#     source_path: str
#
#
# def rank_items(chunks: Iterable[SearchChunk], limit: int) -> list[Recommendation]:
#     best_chunks: dict[UUID, SearchChunk] = {}
#     for chunk in chunks:
#         previous = best_chunks.get(chunk.item_id)
#         if previous is None or chunk.score > previous.score:
#             best_chunks[chunk.item_id] = chunk
#     ordered = sorted(best_chunks.values(), key=lambda chunk: chunk.score, reverse=True)
#     return [
#         Recommendation(
#             item_id=chunk.item_id,
#             title=chunk.title,
#             score=chunk.score,
#             snippet=chunk.chunk,
#             source_path=chunk.source_path,
#         )
#         for chunk in ordered[:limit]
#     ]
#
#
# def recommend_jobs(profile_text: str, limit: int = 10) -> list[Recommendation]:
#     # Overfetch because multiple chunk hits can belong to the same job.
#     chunks = search_job_chunks(profile_text, candidate_count=limit * 10)
#     return rank_items(chunks, limit)
# END DISABLED CODE