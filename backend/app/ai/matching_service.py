
from uuid import UUID

from app.ai.embedding_service import generate_embeddings
from app.ai.resume_retriever import retrieve_relevant_chunks
from app.ai.requirement_evaluator import evaluate_requirement


def match_job_requirements(
    resume_id: UUID,
    requirements: dict,
) -> list[dict]:

    results = []

    for category, items in requirements.items():

        if category == "responsibilities":
            continue

        if not items:
            continue

        # Generate embeddings for requirements in this category
        embeddings = generate_embeddings(items)

        for requirement, embedding in zip(
            items, embeddings, strict=True
        ):

            # Retrieve relevant resume evidence
            chunks = retrieve_relevant_chunks(
                resume_id=resume_id,
                requirement_embedding=embedding,
                top_k=3,
            )

            # Evaluate retrieved evidence using Gemini
            evaluation = evaluate_requirement(
                requirement=requirement,
                category=category,
                resume_chunks=chunks,
            )

            results.append({
                "requirement": requirement,
                "category": category,
                "match_status": evaluation["match_status"],
                "explanation": evaluation["explanation"],
                "evidence_text": evaluation["evidence_text"],
                "retrieved_chunks": chunks,
            })

    return results
