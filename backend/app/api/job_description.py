
from fastapi import APIRouter, HTTPException, status

from app.schemas.job_description import (
    JobDescriptionCreate,
    JobDescriptionResponse,
)
from app.services.job_description import (
    JobDescriptionError,
    create_job_description,
)

router = APIRouter(
    prefix="/job-descriptions",
    tags=["job descriptions"],
)


@router.post(
    "/",
    response_model=JobDescriptionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_job(
    data: JobDescriptionCreate,
) -> JobDescriptionResponse:
    try:
        job = create_job_description(data)
    except JobDescriptionError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail=exc.detail,
        ) from exc

    return JobDescriptionResponse.model_validate(job)
