
from uuid import UUID

from app.ai.analysis_service import run_analysis


RESUME_ID = UUID("e1dc5e5f-4cd3-407f-987e-a9bb5588c4f4")
JOB_ID = UUID("75efc1c3-40c7-448b-9a5d-3d1ade19c7b4")


if __name__ == "__main__":
    result = run_analysis(
        resume_id=RESUME_ID,
        job_id=JOB_ID,
    )

    print("\nAnalysis completed successfully!")
    print(result)
