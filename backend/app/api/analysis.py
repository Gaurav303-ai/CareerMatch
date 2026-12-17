
from fastapi import APIRouter, HTTPException, status

from app.ai.analysis_service import run_analysis
from app.schemas.analysis import AnalysisCreate, AnalysisResponse


router = APIRouter(
    prefix="/analyses",
    tags=["analyses"],
)


@router.post(
    "/",
    response_model=AnalysisResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_analysis(data: AnalysisCreate) -> AnalysisResponse:

    try:
        result = run_analysis(
            resume_id=data.resume_id,
            job_id=data.job_id,
        )

        return AnalysisResponse.model_validate(result)

    except ValueError as exc:
        message = str(exc)

        if "not found" in message.lower():
            status_code = status.HTTP_404_NOT_FOUND
        else:
            status_code = status.HTTP_400_BAD_REQUEST

        raise HTTPException(
            status_code=status_code,
            detail=message,
        ) from exc
