from uuid import UUID
from fastapi import APIRouter, File, HTTPException, UploadFile, status
from app.ai.resume_processor import process_resume
from app.ai.text_cleaner import clean_resume
from app.ai.text_chunker import chunk_documents
# from app.ai.resume_storage import save_resume_chunks
from app.ai.resume_storage import (
    get_existing_chunk_count,
    save_resume_chunks,
)


from app.schemas.resume import ResumeUploadResponse
from app.services.resume_upload import ResumeUploadError, persist_uploaded_resume

router = APIRouter(prefix="/resumes", tags=["resumes"])


@router.post(
    "/upload",
    response_model=ResumeUploadResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_resume(file: UploadFile = File(...)) -> ResumeUploadResponse:
    original_filename = file.filename or ""
    filename = original_filename.replace("\\", "/").rsplit("/", 1)[-1].strip()

    if not filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A filename is required.",
        )
    if len(filename) > 255:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="The filename is too long.",
        )
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF files are accepted.",
        )

    content_type = (file.content_type or "").split(";", 1)[0].strip().lower()
    if content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="The uploaded content type must be application/pdf.",
        )

    try:
        signature = file.file.read(5)
        file.file.seek(0)
    except OSError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file could not be read.",
        ) from exc

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Empty files are not accepted.",
        )
    if signature != b"%PDF-":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="The uploaded file does not have a valid PDF signature.",
        )

    try:
        resume = persist_uploaded_resume(filename, file.file)
    except ResumeUploadError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc

    return ResumeUploadResponse.model_validate(resume)
@router.post("/{resume_id}/process")
def process_uploaded_resume(resume_id: UUID) -> dict:
    try:
        # 1. Check whether this resume is already processed
        existing_count = get_existing_chunk_count(resume_id)

        if existing_count > 0:
            return {
                "resume_id": str(resume_id),
                "chunks_saved": existing_count,
                "message": "Resume was already processed. Existing chunks reused.",
            }

        # 2. Extract PDF text
        documents = process_resume(resume_id)

        # 3. Clean extracted text
        for document in documents:
            document.page_content = clean_resume(document.page_content)

        documents = [
            document for document in documents
            if document.page_content
        ]

        if not documents:
            raise ValueError("No readable text found in the resume.")

        # 4. Create chunks
        chunks = chunk_documents(documents)

        # 5. Generate embeddings and save chunks
        chunks_saved = save_resume_chunks(
            resume_id=resume_id,
            documents=documents,
            chunks=chunks,
        )

        return {
            "resume_id": str(resume_id),
            "chunks_saved": chunks_saved,
            "message": "Resume processed successfully.",
        }

    except ValueError as exc:
        message = str(exc)

        if "not found" in message.lower():
            status_code_value = status.HTTP_404_NOT_FOUND
        elif "already exist" in message.lower():
            status_code_value = status.HTTP_409_CONFLICT
        else:
            status_code_value = status.HTTP_400_BAD_REQUEST

        raise HTTPException(
            status_code=status_code_value,
            detail=message,
        ) from exc