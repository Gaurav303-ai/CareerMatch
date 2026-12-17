
from google import genai

from app.core.config import get_settings


settings = get_settings()

if settings.gemini_api_key is None:
    raise ValueError("GEMINI_API_KEY is not configured")

client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=texts,
        config={
            "output_dimensionality": 3072,
        },
    )

    return [
        embedding.values
        for embedding in response.embeddings
    ]
