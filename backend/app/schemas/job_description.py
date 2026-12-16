from __future__ import annotations

from datetime import datetime
from typing import Annotated, Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


NonEmptyText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
NonEmptyTitle = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=255),
]
OptionalCompany = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=255),
]


class JobDescriptionCreate(BaseModel):
    title: NonEmptyTitle
    company: OptionalCompany | None = None
    description: NonEmptyText
    requirements: dict[str, Any] | None = None


class JobDescriptionUpdate(BaseModel):
    title: NonEmptyTitle | None = None
    company: OptionalCompany | None = None
    description: NonEmptyText | None = None
    requirements: dict[str, Any] | None = None

    @field_validator("title", "description", mode="before")
    @classmethod
    def required_fields_cannot_be_null(cls, value: object) -> object:
        if value is None:
            raise ValueError("field cannot be null")
        return value


class JobDescriptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str
    company: str | None
    description: str
    requirements: dict[str, Any] | None
    created_at: datetime
    updated_at: datetime
