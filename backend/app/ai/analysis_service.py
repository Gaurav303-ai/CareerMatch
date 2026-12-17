
from decimal import Decimal
from uuid import UUID
import re
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.ai.matching_service import match_job_requirements
from app.ai.scoring_service import calculate_score
from app.db.session import SessionLocal
from app.models.analysis import Analysis
from app.models.analysis_evidence import AnalysisEvidence
from app.models.job_description import JobDescription
from app.models.resume import Resume


def _normalize_evidence_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().casefold()


def _find_supporting_chunk(result: dict) -> dict | None:
    evidence_text = result.get("evidence_text")

    if not evidence_text:
        return None

    normalized_evidence = _normalize_evidence_text(evidence_text)

    for chunk in result.get("retrieved_chunks", []):
        normalized_content = _normalize_evidence_text(
            chunk["content"]
        )

        if normalized_evidence in normalized_content:
            return chunk

    return None


def run_analysis(
    resume_id: UUID,
    job_id: UUID,
) -> Analysis:

    # 1. Fetch resume and JD requirements
    with SessionLocal() as session:
        resume = session.get(Resume, resume_id)
        job = session.get(JobDescription, job_id)

        if resume is None:
            raise ValueError("Resume not found")

        if job is None:
            raise ValueError("Job description not found")
        existing_analysis = session.scalar(
            select(Analysis)
            .options(selectinload(Analysis.evidences))
            .where(
                Analysis.resume_id == resume_id,
                Analysis.job_id == job_id,
            )
        )

        if existing_analysis is not None:
            return existing_analysis

        requirements = job.requirements

    if not requirements:
        raise ValueError(
            "Job description requirements have not been extracted"
        )

    # 2. Run semantic retrieval and Gemini evaluation
    results = match_job_requirements(
        resume_id=resume_id,
        requirements=requirements,
    )

    # 3. Calculate score
    score_summary = calculate_score(results)

    # 4. Prepare JSONB result
    stored_results = []

    for result in results:
        stored_chunks = []

        for chunk in result["retrieved_chunks"]:
            stored_chunks.append({
                "chunk_id": str(chunk["chunk_id"]),
                "chunk_index": chunk["chunk_index"],
                "content": chunk["content"],
                "similarity_score": chunk["similarity_score"],
            })

        stored_results.append({
            "requirement": result["requirement"],
            "category": result["category"],
            "match_status": result["match_status"],
            "explanation": result["explanation"],
            "evidence_text": result["evidence_text"],
            "retrieved_chunks": stored_chunks,
        })

    analysis_result = {
        "summary": score_summary,
        "requirements": stored_results,
    }

    # 5. Save analysis and evidence in one transaction
    with SessionLocal.begin() as session:

        analysis = Analysis(
            resume_id=resume_id,
            job_id=job_id,
            overall_score=Decimal(
                str(score_summary["overall_score"])
            ),
            result=analysis_result,
        )

        session.add(analysis)
        session.flush()

        analysis_id = analysis.id

        evidence_records = []

        for result in results:
            supporting_chunk = _find_supporting_chunk(result)

            resume_chunk_id = None
            relevance_score = None

            if supporting_chunk is not None:
                resume_chunk_id = supporting_chunk["chunk_id"]

                similarity = float(
                    supporting_chunk["similarity_score"]
                )

                # Keep relevance score within the schema's 0–1 range
                similarity = max(0.0, min(1.0, similarity))

                relevance_score = Decimal(str(similarity))

            evidence_records.append(
                AnalysisEvidence(
                    analysis_id=analysis_id,
                    resume_chunk_id=resume_chunk_id,
                    skill=result["requirement"],
                    match_status=result["match_status"],
                    evidence_text=result["evidence_text"],
                    relevance_score=relevance_score,
                )
            )

        session.add_all(evidence_records)

    # 6. Fetch saved analysis with its evidence
    with SessionLocal() as session:
        saved_analysis = session.scalar(
            select(Analysis)
            .options(selectinload(Analysis.evidences))
            .where(Analysis.id == analysis_id)
        )

        if saved_analysis is None:
            raise ValueError("Saved analysis not found")

        return saved_analysis
