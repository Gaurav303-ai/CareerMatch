
# from fastapi import APIRouter, HTTPException, status

# from app.schemas.job_description import (
#     JobDescriptionCreate,
#     JobDescriptionResponse,
# )
# from app.services.job_description import (
#     JobDescriptionError,
#     create_job_description,
# )

# router = APIRouter(
#     prefix="/job-descriptions",
#     tags=["job descriptions"],
# )


# @router.post(
#     "/",
#     response_model=JobDescriptionResponse,
#     status_code=status.HTTP_201_CREATED,
# )
# def create_job(
#     data: JobDescriptionCreate,
# ) -> JobDescriptionResponse:
#     try:
#         job = create_job_description(data)
#     except JobDescriptionError as exc:
#         raise HTTPException(
#             status_code=exc.status_code,
#             detail=exc.detail,
#         ) from exc

#     return JobDescriptionResponse.model_validate(job)

from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.ai.jd_processor import process_job_description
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


@router.post("/{job_id}/process")
def process_job(job_id: UUID) -> dict:
    try:
        result = process_job_description(job_id)
    except ValueError as exc:
        message = str(exc)

        if "not found" in message.lower():
            status_code_value = status.HTTP_404_NOT_FOUND
        elif "temporarily busy" in message.lower():
            status_code_value = status.HTTP_503_SERVICE_UNAVAILABLE
        else:
            status_code_value = status.HTTP_400_BAD_REQUEST

        raise HTTPException(
            status_code=status_code_value,
            detail=message,
        ) from exc

    return {
        "job_id": result["job_id"],
        "requirements": result["requirements"],
    }
