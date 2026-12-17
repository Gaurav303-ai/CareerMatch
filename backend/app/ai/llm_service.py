
from google import genai

from app.core.config import get_settings


settings = get_settings()

if settings.gemini_api_key is None:
    raise ValueError("GEMINI_API_KEY is not configured")


client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)

MODEL_NAME = "gemini-3.5-flash-lite"


def generate_text(prompt: str) -> str:
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config={
            "temperature": 0.1,
        },
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response")

    return response.text
