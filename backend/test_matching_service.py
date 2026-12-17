
from uuid import UUID

from app.ai.matching_service import match_job_requirements
from app.db.session import SessionLocal
from app.models.job_description import JobDescription


JOB_ID = UUID("75efc1c3-40c7-448b-9a5d-3d1ade19c7b4")

# Copy the same resume ID from test_resume_retriever.py
RESUME_ID = UUID("e1dc5e5f-4cd3-407f-987e-a9bb5588c4f4")


if __name__ == "__main__":

    # Fetch extracted JD requirements
    with SessionLocal() as session:
        job = session.get(JobDescription, JOB_ID)

        if job is None:
            raise ValueError("Job description not found")

        requirements = job.requirements

    if not requirements:
        raise ValueError("JD requirements have not been extracted")

    # Run complete matching pipeline
    results = match_job_requirements(
        resume_id=RESUME_ID,
        requirements=requirements,
    )

    # Display evaluation results
    for result in results:
        print("\n----------------------------")
        print("Requirement:", result["requirement"])
        print("Category:", result["category"])
        print("Status:", result["match_status"])
        print("Explanation:", result["explanation"])
        print("Evidence:", result["evidence_text"])

    print("\nTotal evaluated requirements:", len(results))
