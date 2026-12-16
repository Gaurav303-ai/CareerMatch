from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, ForeignKey, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import UUID as PostgreSQLUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.analysis import Analysis
    from app.models.resume_chunk import ResumeChunk


class AnalysisEvidence(Base):
    __tablename__ = "analysis_evidence"

    id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )
    analysis_id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True),
        ForeignKey("analyses.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    resume_chunk_id: Mapped[UUID | None] = mapped_column(
        PostgreSQLUUID(as_uuid=True),
        ForeignKey("resume_chunks.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    skill: Mapped[str] = mapped_column(String(255), nullable=False)
    match_status: Mapped[str] = mapped_column(String(32), nullable=False)
    evidence_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    relevance_score: Mapped[Decimal | None] = mapped_column(
        Numeric(6, 5),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    analysis: Mapped[Analysis] = relationship(
        "Analysis",
        back_populates="evidences",
    )
    resume_chunk: Mapped[ResumeChunk | None] = relationship(
        "ResumeChunk",
        back_populates="evidences",
    )
