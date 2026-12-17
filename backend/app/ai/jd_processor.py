
from uuid import UUID

from app.ai.embedding_service import generate_embeddings
from app.ai.jd_requirement_extractor import extract_requirements
from app.ai.text_cleaner import clean_resume
from app.db.session import SessionLocal
from app.models.job_description import JobDescription


def process_job_description(job_id: UUID) -> dict:
    # 1. Fetch JD from PostgreSQL
    with SessionLocal() as session:
        job = session.get(JobDescription, job_id)

        if job is None:
            raise ValueError("Job description not found")

        description = job.description

    # 2. Clean JD text
    cleaned_text = clean_resume(description)

    if not cleaned_text:
        raise ValueError("Job description is empty after cleaning")

    # 3. Extract structured requirements using Gemini
    requirements = extract_requirements(cleaned_text)

    # 4. Convert requirements into individual items
    requirement_items = []

    for category, items in requirements.items():
        for item in items:
            requirement_items.append({
                "category": category,
                "text": item,
            })

    # 5. Generate embeddings for individual requirements
    if requirement_items:
        texts = [item["text"] for item in requirement_items]
        embeddings = generate_embeddings(texts)

        if len(embeddings) != len(requirement_items):
            raise ValueError("Requirement embedding count mismatch")

        for item, embedding in zip(
            requirement_items, embeddings, strict=True
        ):
            item["embedding"] = embedding

    # 6. Save extracted requirements in PostgreSQL
    with SessionLocal.begin() as session:
        job = session.get(JobDescription, job_id)

        if job is None:
            raise ValueError("Job description not found")

        job.requirements = requirements

    return {
        "job_id": str(job_id),
        "requirements": requirements,
        "requirement_items": requirement_items,
    }
