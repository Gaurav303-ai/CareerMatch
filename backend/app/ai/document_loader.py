
from langchain_community.document_loaders import PyPDFLoader


def extract_pdf_text(file_path: str):
    loader = PyPDFLoader(file_path, mode="page")
    documents = loader.load()

    return documents
