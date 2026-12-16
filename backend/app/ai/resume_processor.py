
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import UUID

from app.ai.document_loader import extract_pdf_text
from app.core.config import get_settings
from app.db.session import SessionLocal
from app.models.resume import Resume
from app.services.resume_upload import _create_private_bucket


def process_resume(resume_id: UUID):
    # 1. Get the resume storage path from PostgreSQL
    with SessionLocal() as session:
        resume = session.get(Resume, resume_id)

        if resume is None:
            raise ValueError("Resume not found")

        storage_path = resume.file_path

    # 2. Connect to the existing Supabase Storage bucket
    settings = get_settings()
    _, bucket = _create_private_bucket(settings)

    # 3. Download PDF and process it temporarily
    with TemporaryDirectory(prefix="resume-processing-") as temp_dir:
        pdf_bytes = bucket.download(storage_path)

        pdf_path = Path(temp_dir) / "resume.pdf"
        pdf_path.write_bytes(pdf_bytes)

        # 4. Extract text using PyPDFLoader
        documents = extract_pdf_text(str(pdf_path))

        return documents
