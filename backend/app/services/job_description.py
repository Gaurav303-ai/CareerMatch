
import logging
from uuid import UUID, uuid4

from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.db.session import SessionLocal, engine
from app.models.job_description import JobDescription
from app.models.user import User
from app.schemas.job_description import JobDescriptionCreate

logger = logging.getLogger(__name__)


class JobDescriptionError(Exception):
    def __init__(self, detail: str, status_code: int) -> None:
        super().__init__(detail)
        self.detail = detail
        self.status_code = status_code


def _get_user_id() -> UUID:
    settings = get_settings()

    # if settings.app_env.casefold() != "development":
    #     raise JobDescriptionError(
    #         "The temporary default user is available only in development.",
    #         503,
    #     )
    if (
        settings.app_env.casefold() != "development"
        and not (
            settings.app_env.casefold() == "production"
            and settings.allow_demo_user_in_production
        )
    ):
        raise JobDescriptionError(
            "The temporary default user is available only in development.",
            503,
        )

    if not settings.default_user_id or not settings.default_user_id.strip():
        raise JobDescriptionError(
            "Job description identity is not configured.",
            503,
        )

    try:
        return UUID(settings.default_user_id.strip())
    except ValueError as exc:
        raise JobDescriptionError(
            "Job description identity is not configured correctly.",
            503,
        ) from exc


def create_job_description(
    data: JobDescriptionCreate,
) -> JobDescription:
    user_id = _get_user_id()

    if engine is None:
        raise JobDescriptionError("Database is not configured.", 503)

    try:
        session = SessionLocal(expire_on_commit=False)
    except SQLAlchemyError as exc:
        logger.error(
            "Job description database session could not be opened (%s)",
            type(exc).__name__,
        )
        raise JobDescriptionError(
            "Job description persistence is unavailable.",
            503,
        ) from exc

    with session:
        try:
            user = session.get(User, user_id)

            if user is None:
                raise JobDescriptionError(
                    "The configured development user does not exist.",
                    503,
                )

            job = JobDescription(
                id=uuid4(),
                user_id=user_id,
                title=data.title,
                company=data.company,
                description=data.description,
                requirements=data.requirements,
            )

            session.add(job)
            session.commit()

            return job

        except SQLAlchemyError as exc:
            session.rollback()
            logger.error(
                "Job description database persistence failed (%s)",
                type(exc).__name__,
            )
            raise JobDescriptionError(
                "Job description could not be saved.",
                500,
            ) from exc
