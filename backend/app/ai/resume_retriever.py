
from uuid import UUID

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.resume_chunk import (
    ResumeChunk,
    EMBEDDING_DIMENSIONS,
)


def retrieve_relevant_chunks(
    resume_id: UUID,
    requirement_embedding: list[float],
    top_k: int = 3,
) -> list[dict]:

    if len(requirement_embedding) != EMBEDDING_DIMENSIONS:
        raise ValueError("Invalid requirement embedding dimensions")

    if top_k <= 0:
        raise ValueError("top_k must be greater than zero")

    distance = ResumeChunk.embedding.cosine_distance(
        requirement_embedding
    )

    statement = (
        select(ResumeChunk, distance.label("distance"))
        .where(
            ResumeChunk.resume_id == resume_id,
            ResumeChunk.embedding.is_not(None),
        )
        .order_by(distance)
        .limit(top_k)
    )

    with SessionLocal() as session:
        results = session.execute(statement).all()

    retrieved_chunks = []

    for chunk, cosine_distance in results:
        retrieved_chunks.append({
            "chunk_id": chunk.id,
            "chunk_index": chunk.chunk_index,
            "content": chunk.content,
            "similarity_score": round(
                1.0 - float(cosine_distance), 5
            ),
        })

    return retrieved_chunks
