from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, RootModel


class AnalysisCreate(BaseModel):
    resume_id: UUID
    job_id: UUID


class AnalysisResultResponse(RootModel[dict[str, Any]]):
    pass


class AnalysisEvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    analysis_id: UUID
    resume_chunk_id: UUID | None
    skill: str
    match_status: str
    evidence_text: str | None
    relevance_score: Decimal | None = Field(default=None, ge=0, le=1)
    created_at: datetime


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    resume_id: UUID
    job_id: UUID
    overall_score: Decimal | None = Field(default=None, ge=0, le=100)
    result: AnalysisResultResponse | None
    created_at: datetime
    evidences: list[AnalysisEvidenceResponse]
