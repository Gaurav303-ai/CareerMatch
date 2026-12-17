
from uuid import UUID

from langchain_core.documents import Document
from sqlalchemy import select

from app.ai.embedding_service import generate_embeddings
from app.db.session import SessionLocal
from app.models.resume import Resume
from app.models.resume_chunk import ResumeChunk, EMBEDDING_DIMENSIONS
from sqlalchemy import select, func
def get_existing_chunk_count(resume_id: UUID) -> int:
    with SessionLocal() as session:
        count = session.scalar(
            select(func.count(ResumeChunk.id))
            .where(ResumeChunk.resume_id == resume_id)
        )

    return count or 0
def save_resume_chunks(
    resume_id: UUID,
    documents: list[Document],
    chunks: list[Document],
) -> int:

    # 1. Prepare the complete extracted resume text
    full_text = "\n\n".join(
        document.page_content for document in documents
    ).strip()

    if not full_text:
        raise ValueError("No extracted text found")

    if not chunks:
        raise ValueError("No chunks found")

    chunk_texts = [
        chunk.page_content for chunk in chunks
    ]

    # 2. Check that the resume exists and has no saved chunks
    with SessionLocal() as session:
        resume = session.get(Resume, resume_id)

        if resume is None:
            raise ValueError("Resume not found")

        existing_chunk = session.scalar(
            select(ResumeChunk.id)
            .where(ResumeChunk.resume_id == resume_id)
            .limit(1)
        )

        if existing_chunk is not None:
            raise ValueError("Chunks already exist for this resume")

    # 3. Generate embeddings using Gemini
    embeddings = generate_embeddings(chunk_texts)

    if len(embeddings) != len(chunks):
        raise ValueError("Number of embeddings does not match chunks")

    # 4. Validate embedding dimensions
    for embedding in embeddings:
        if len(embedding) != EMBEDDING_DIMENSIONS:
            raise ValueError("Invalid embedding dimensions")

    # 5. Create database records
    chunk_records = []

    for index, (chunk, embedding) in enumerate(
        zip(chunks, embeddings, strict=True)
    ):
        chunk_record = ResumeChunk(
            resume_id=resume_id,
            chunk_index=chunk.metadata.get("chunk_index", index),
            content=chunk.page_content,
            embedding=embedding,
        )

        chunk_records.append(chunk_record)

    # 6. Save everything in one database transaction
    with SessionLocal.begin() as session:
        resume = session.get(Resume, resume_id)

        if resume is None:
            raise ValueError("Resume not found")

        # Check again before insertion
        existing_chunk = session.scalar(
            select(ResumeChunk.id)
            .where(ResumeChunk.resume_id == resume_id)
            .limit(1)
        )

        if existing_chunk is not None:
            raise ValueError("Chunks already exist for this resume")

        resume.extracted_text = full_text

        session.add_all(chunk_records)

    return len(chunk_records)
