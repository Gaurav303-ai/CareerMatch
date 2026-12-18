
import hashlib
import logging
import shutil
from datetime import datetime, timezone
from pathlib import Path
from re import sub
from tempfile import TemporaryDirectory
from typing import Any, BinaryIO
from urllib.parse import quote
from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from supabase import Client, create_client

from app.core.config import Settings, get_settings
from app.db.session import SessionLocal, engine
from app.models.resume import Resume
from app.models.user import User

logger = logging.getLogger(__name__)

RESUME_BUCKET = "resumes"
COPY_BUFFER_SIZE = 1024 * 1024


class ResumeUploadError(Exception):
    def __init__(self, detail: str, status_code: int) -> None:
        super().__init__(detail)
        self.detail = detail
        self.status_code = status_code


def _configured_user_id(settings: Settings) -> UUID:
    # if settings.app_env.casefold() != "development":
    #     raise ResumeUploadError(
    #         "The temporary default upload user is available only in development.",
    #         503,
    #     )
    if (
        settings.app_env.casefold() != "development"
        and not (
            settings.app_env.casefold() == "production"
            and settings.allow_demo_user_in_production
        )
    ):
        raise ResumeUploadError(
            "The temporary default upload user is available only in development.",
            503,
        )
    if not settings.default_user_id or not settings.default_user_id.strip():
        raise ResumeUploadError(
            "Resume upload identity is not configured.", 503)

    try:
        return UUID(settings.default_user_id.strip())
    except ValueError as exc:
        raise ResumeUploadError(
            "Resume upload identity is not configured correctly.",
            503,
        ) from exc


def _safe_storage_error_message(exc: Exception, settings: Settings) -> str:
    message = getattr(exc, "message", None) or str(exc)
    if not isinstance(message, str):
        message = str(message)

    secret_values = (
        settings.supabase_url,
        (
            settings.supabase_service_role_key.get_secret_value()
            if settings.supabase_service_role_key is not None
            else None
        ),
    )
    for secret in secret_values:
        if secret:
            message = message.replace(secret, "[REDACTED]")
            message = message.replace(quote(secret, safe=""), "[REDACTED_URL]")

    message = sub(r"(?i)https?://\S+", "[REDACTED_URL]", message)
    message = sub(r"(?i)\bbearer\s+\S+", "Bearer [REDACTED]", message)
    message = sub(
        r"(?i)\b[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b",
        "[REDACTED_TOKEN]",
        message,
    )
    message = sub(
        r"(?i)(service[_ -]?role[_ -]?key|apikey|api[_ -]?key)\s*[:=]\s*\S+",
        r"\1=[REDACTED]",
        message,
    )
    return message[:500]


def _log_storage_error(operation: str, exc: Exception, settings: Settings) -> None:
    status_code = getattr(exc, "status", None) or getattr(
        exc, "status_code", None)
    error_code = getattr(exc, "code", None)
    if isinstance(status_code, int):
        safe_status = status_code
    elif status_code is not None:
        safe_status = _safe_storage_error_message(
            Exception(str(status_code)), settings)
    else:
        safe_status = "unknown"
    safe_code = (
        _safe_storage_error_message(Exception(str(error_code)), settings)
        if error_code is not None
        else "unknown"
    )
    logger.error(
        "Supabase Storage %s failed: status=%s code=%s message=%s",
        operation,
        safe_status,
        safe_code,
        _safe_storage_error_message(exc, settings),
    )


def _storage_error_detail(exc: Exception, operation: str) -> str:
    status_code = getattr(exc, "status", None) or getattr(
        exc, "status_code", None)
    message = str(getattr(exc, "message", None) or exc).casefold()
    error_code = str(getattr(exc, "code", "")).casefold()
    details = f"{message} {error_code}"

    if operation == "client initialization" and (
        isinstance(exc, ValueError) or "url" in details and "invalid" in details
    ):
        return "The configured Supabase URL is invalid."
    if status_code == 401 or "authentication" in details or "invalid api key" in details:
        return "Supabase Storage authentication failed."
    if status_code == 403 or "permission" in details or "forbidden" in details:
        return "Supabase Storage denied access to the resumes bucket."
    if status_code == 404 or "bucket not found" in details:
        return "The resumes Storage bucket was not found in the configured Supabase project."
    return "Resume storage is unavailable."


def _create_private_bucket(settings: Settings) -> tuple[Client, Any]:
    if not settings.supabase_url or not settings.supabase_url.strip():
        raise ResumeUploadError("Resume storage is not configured.", 503)
    if settings.supabase_service_role_key is None:
        raise ResumeUploadError("Resume storage is not configured.", 503)

    try:
        client = create_client(
            settings.supabase_url.strip(),
            settings.supabase_service_role_key.get_secret_value(),
        )
    except Exception as exc:
        _log_storage_error("client initialization", exc, settings)
        raise ResumeUploadError(
            _storage_error_detail(exc, "client initialization"),
            503,
        ) from exc

    try:
        bucket_info = client.storage.get_bucket(RESUME_BUCKET)
    except Exception as exc:
        _log_storage_error(
            f"bucket verification for {RESUME_BUCKET}", exc, settings)
        raise ResumeUploadError(
            _storage_error_detail(exc, "bucket verification"),
            503,
        ) from exc

    if bucket_info.public:
        raise ResumeUploadError(
            "The resumes Storage bucket must be private.",
            503,
        )

    return client, client.storage.from_(RESUME_BUCKET)


def _remove_storage_object(bucket: Any, storage_path: str) -> None:
    try:
        removed = bucket.remove([storage_path])
        if not removed:
            logger.error(
                "Supabase Storage cleanup did not confirm object removal")
    except Exception as exc:
        logger.error("Supabase Storage cleanup failed (%s)",
                     type(exc).__name__)


def _upload_storage_object(bucket: Any, storage_path: str, file: BinaryIO) -> None:
    with TemporaryDirectory(prefix="resume-upload-") as temp_directory:
        temporary_path = Path(temp_directory) / "upload.pdf"
        file.seek(0)
        with temporary_path.open("wb") as temporary_file:
            shutil.copyfileobj(file, temporary_file, length=COPY_BUFFER_SIZE)
        with temporary_path.open("rb") as temporary_file:
            bucket.upload(
                storage_path,
                temporary_file,
                file_options={
                    "content-type": "application/pdf",
                    "upsert": "false",
                },
            )


def _calculate_file_hash(file: BinaryIO) -> str:
    digest = hashlib.sha256()
    file.seek(0)

    while chunk := file.read(COPY_BUFFER_SIZE):
        digest.update(chunk)

    file.seek(0)
    return digest.hexdigest()


def _find_existing_resume(user_id: UUID, content_hash: str) -> Resume | None:
    with SessionLocal() as session:
        statement = select(Resume).where(
            Resume.user_id == user_id,
            Resume.content_hash == content_hash,
        )
        return session.scalar(statement)


def persist_uploaded_resume(filename: str, file: BinaryIO) -> Resume:
    settings = get_settings()
    user_id = _configured_user_id(settings)

    if engine is None:
        raise ResumeUploadError("Database is not configured.", 503)

    content_hash = _calculate_file_hash(file)

    try:
        existing_resume = _find_existing_resume(user_id, content_hash)
    except SQLAlchemyError as exc:
        logger.error("Resume duplicate lookup failed (%s)", type(exc).__name__)
        raise ResumeUploadError(
            "Resume persistence is unavailable.", 503) from exc

    if existing_resume is not None:
        logger.info("Existing resume reused: %s", existing_resume.id)
        return existing_resume

    try:
        session = SessionLocal(expire_on_commit=False)
    except SQLAlchemyError as exc:
        logger.error(
            "Resume database session could not be opened (%s)", type(exc).__name__)
        raise ResumeUploadError(
            "Resume persistence is unavailable.", 503) from exc

    with session:
        try:
            user = session.get(User, user_id)
        except SQLAlchemyError as exc:
            logger.error("Resume owner lookup failed (%s)", type(exc).__name__)
            raise ResumeUploadError(
                "Resume persistence is unavailable.", 503) from exc

        if user is None:
            raise ResumeUploadError(
                "The configured development user does not exist.",
                503,
            )

        session.rollback()
        _, bucket = _create_private_bucket(settings)
        storage_path = f"{user_id}/{uuid4()}.pdf"

        try:
            _upload_storage_object(bucket, storage_path, file)
        except Exception as exc:
            logger.error("Resume Storage upload failed (%s)",
                         type(exc).__name__)
            _remove_storage_object(bucket, storage_path)
            raise ResumeUploadError(
                "Resume file could not be stored.", 502) from exc

        now = datetime.now(timezone.utc)
        resume = Resume(
            id=uuid4(),
            user_id=user_id,
            filename=filename,
            file_path=storage_path,
            content_hash=content_hash,
            created_at=now,
            updated_at=now,
        )

        try:
            session.add(resume)
            session.commit()

        except IntegrityError as exc:
            session.rollback()
            _remove_storage_object(bucket, storage_path)

            try:
                existing_resume = _find_existing_resume(user_id, content_hash)
            except SQLAlchemyError as lookup_exc:
                logger.error(
                    "Resume lookup after duplicate conflict failed (%s)",
                    type(lookup_exc).__name__,
                )
                raise ResumeUploadError(
                    "Resume persistence is unavailable.",
                    503,
                ) from lookup_exc

            if existing_resume is not None:
                logger.info(
                    "Existing resume reused after upload conflict: %s", existing_resume.id)
                return existing_resume

            logger.error("Resume uniqueness conflict without existing record")
            raise ResumeUploadError(
                "Resume could not be saved due to a database conflict.",
                409,
            ) from exc

        except SQLAlchemyError as exc:
            session.rollback()
            _remove_storage_object(bucket, storage_path)
            logger.error("Resume database persistence failed (%s)",
                         type(exc).__name__)
            raise ResumeUploadError(
                "Resume metadata could not be saved.",
                500,
            ) from exc

        return resume
