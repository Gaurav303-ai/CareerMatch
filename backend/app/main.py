import logging
import socket
import ssl

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError, SQLAlchemyError
from app.api.job_description import router as job_description_router
from app.api.resume import router as resume_router
from app.db.session import engine
from app.api.analysis import router as analysis_router
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Resume Analyzer API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://career-match-wheat.vercel.app",
    ],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
    allow_credentials=False,
)
app.include_router(resume_router)
app.include_router(job_description_router)
app.include_router(analysis_router)

def _database_error_category(exc: SQLAlchemyError) -> str:
    original = exc.orig if isinstance(exc, DBAPIError) else exc
    message = str(original).lower()

    if isinstance(original, socket.gaierror) or any(
        marker in message
        for marker in (
            "getaddrinfo failed",
            "could not translate host name",
            "could not resolve",
            "name or service not known",
            "temporary failure in name resolution",
        )
    ):
        return "DNS failure"
    if "authentication failed" in message or "password authentication failed" in message:
        return "auth failure"
    if (
        isinstance(original, (TimeoutError, socket.timeout))
        or "timeout" in message
        or "timed out" in message
    ):
        return "timeout"
    if (
        isinstance(original, ssl.SSLError)
        or "ssl" in message
        or "tls" in message
        or "certificate" in message
    ):
        return "SSL"
    return "connection failure"


@app.get("/")
def welcome() -> dict[str, str]:
    return {"message": "Welcome to the AI Resume Analyzer API"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/db")
def database_health() -> dict[str, str]:
    if engine is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is not configured",
        )

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        category = _database_error_category(exc)
        logger.error("Database health check failed: %s", category)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {category}",
        ) from exc

    return {"status": "ok", "database": "connected"}