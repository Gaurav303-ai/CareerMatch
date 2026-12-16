from __future__ import annotations

from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, field_validator


NonEmptyName = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=255),
]


class UserCreate(BaseModel):
    email: EmailStr = Field(max_length=320)
    full_name: NonEmptyName | None = None


class UserUpdate(BaseModel):
    email: EmailStr | None = Field(default=None, max_length=320)
    full_name: NonEmptyName | None = None

    @field_validator("email", mode="before")
    @classmethod
    def email_cannot_be_null(cls, value: object) -> object:
        if value is None:
            raise ValueError("email cannot be null")
        return value


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: str | None
    created_at: datetime
    updated_at: datetime
