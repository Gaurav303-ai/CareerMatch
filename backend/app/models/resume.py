# from __future__ import annotations

# from datetime import datetime
# from typing import TYPE_CHECKING
# from uuid import UUID, uuid4

# from sqlalchemy import DateTime, ForeignKey, String, Text, func
# from sqlalchemy.dialects.postgresql import UUID as PostgreSQLUUID
# from sqlalchemy.orm import Mapped, mapped_column, relationship

# from app.db.session import Base

# if TYPE_CHECKING:
#     from app.models.analysis import Analysis
#     from app.models.resume_chunk import ResumeChunk
#     from app.models.user import User


# class Resume(Base):
#     __tablename__ = "resumes"

#     id: Mapped[UUID] = mapped_column(
#         PostgreSQLUUID(as_uuid=True),
#         primary_key=True,
#         default=uuid4,
#     )
#     user_id: Mapped[UUID] = mapped_column(
#         PostgreSQLUUID(as_uuid=True),
#         ForeignKey("users.id", ondelete="CASCADE"),
#         nullable=False,
#         index=True,
#     )
#     filename: Mapped[str] = mapped_column(String(255), nullable=False)
#     file_path: Mapped[str] = mapped_column(String(2048), nullable=False)
#     extracted_text: Mapped[str | None] = mapped_column(Text, nullable=True)
#     created_at: Mapped[datetime] = mapped_column(
#         DateTime(timezone=True),
#         nullable=False,
#         server_default=func.now(),
#     )
#     updated_at: Mapped[datetime] = mapped_column(
#         DateTime(timezone=True),
#         nullable=False,
#         server_default=func.now(),
#         onupdate=func.now(),
#     )

#     user: Mapped[User] = relationship("User", back_populates="resumes")
#     chunks: Mapped[list[ResumeChunk]] = relationship(
#         "ResumeChunk",
#         back_populates="resume",
#         cascade="all, delete-orphan",
#         passive_deletes=True,
#     )
#     analyses: Mapped[list[Analysis]] = relationship(
#         "Analysis",
#         back_populates="resume",
#         cascade="all, delete",
#         passive_deletes=True,
#     )

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import (
    DateTime,
    ForeignKey,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID as PostgreSQLUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.analysis import Analysis
    from app.models.resume_chunk import ResumeChunk
    from app.models.user import User


class Resume(Base):
    __tablename__ = "resumes"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "content_hash",
            name="uq_resumes_user_content_hash",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    user_id: Mapped[UUID] = mapped_column(
        PostgreSQLUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    filename: Mapped[str] = mapped_column(String(255), nullable=False)

    file_path: Mapped[str] = mapped_column(String(2048), nullable=False)

    content_hash: Mapped[str | None] = mapped_column(
        String(64),
        nullable=True,
    )

    extracted_text: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    user: Mapped[User] = relationship("User", back_populates="resumes")

    chunks: Mapped[list[ResumeChunk]] = relationship(
        "ResumeChunk",
        back_populates="resume",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    analyses: Mapped[list[Analysis]] = relationship(
        "Analysis",
        back_populates="resume",
        cascade="all, delete",
        passive_deletes=True,
    )
