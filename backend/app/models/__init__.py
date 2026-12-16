"""SQLAlchemy models; importing this package registers all model tables."""

from app.models.analysis import Analysis
from app.models.analysis_evidence import AnalysisEvidence
from app.models.job_description import JobDescription
from app.models.resume import Resume
from app.models.resume_chunk import ResumeChunk
from app.models.user import User

__all__ = [
    "Analysis",
    "AnalysisEvidence",
    "JobDescription",
    "Resume",
    "ResumeChunk",
    "User",
]
