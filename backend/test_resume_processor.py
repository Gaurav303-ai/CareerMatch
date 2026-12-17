

from uuid import UUID

from app.ai.resume_processor import process_resume
from app.ai.text_cleaner import clean_resume
from app.ai.text_chunker import chunk_documents
from app.ai.resume_storage import save_resume_chunks


resume_id = UUID("e1dc5e5f-4cd3-407f-987e-a9bb5588c4f4")


# 1. Extract PDF text
documents = process_resume(resume_id)

# 2. Clean extracted text
for document in documents:
    document.page_content = clean_resume(document.page_content)

# 3. Create chunks
chunks = chunk_documents(documents)

print("Total chunks:", len(chunks))

# 4. Save text, chunks, and embeddings
saved_count = save_resume_chunks(
    resume_id=resume_id,
    documents=documents,
    chunks=chunks,
)

print(f"Successfully saved {saved_count} chunks!")
