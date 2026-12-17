# from google import genai
# from google.genai.errors import ServerError

# from app.core.config import get_settings


# settings = get_settings()

# if settings.gemini_api_key is None:
#     raise ValueError("GEMINI_API_KEY is not configured")

# client = genai.Client(
#     api_key=settings.gemini_api_key.get_secret_value()
# )

# MODEL_NAME = "gemini-3.5-flash-lite"


# def generate_text(prompt: str) -> str:
#     try:
#         response = client.models.generate_content(
#             model=MODEL_NAME,
#             contents=prompt,
#             config={
#                 "temperature": 0.1,
#                 "response_mime_type": "application/json",
#             },
#         )

#     except ServerError as exc:
#         if exc.code == 503:
#             raise ValueError(
#                 "AI service is temporarily busy. Please retry."
#             ) from exc
#         raise

#     if not response.text:
#         raise ValueError("Gemini returned an empty response")

#     return response.text

import logging
import time

from google import genai
from google.genai.errors import APIError

from app.core.config import get_settings


logger = logging.getLogger(__name__)

settings = get_settings()

if settings.gemini_api_key is None:
    raise ValueError("GEMINI_API_KEY is not configured")

client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)

PRIMARY_MODEL = "gemini-3.5-flash-lite"
FALLBACK_MODEL = "gemini-3.8-flash"

RETRYABLE_STATUS_CODES = {429, 500, 502, 503, 504}
MAX_ATTEMPTS = 2


def _generate_with_model(prompt: str, model: str) -> str:
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config={
                    "temperature": 0.1,
                    "response_mime_type": "application/json",
                },
            )

            if not response.text:
                raise ValueError("Gemini returned an empty response")

            return response.text

        except APIError as exc:
            if exc.code not in RETRYABLE_STATUS_CODES:
                raise

            logger.warning(
                "%s failed with HTTP %s (attempt %s/%s)",
                model,
                exc.code,
                attempt,
                MAX_ATTEMPTS,
            )

            if attempt == MAX_ATTEMPTS:
                raise

            time.sleep(2 ** (attempt - 1))

    raise RuntimeError("Unexpected model generation failure")


def generate_text(prompt: str) -> str:
    models = [PRIMARY_MODEL, FALLBACK_MODEL]

    for model in models:
        try:
            return _generate_with_model(prompt, model)

        except APIError as exc:
            if exc.code not in RETRYABLE_STATUS_CODES:
                raise

            logger.warning(
                "%s unavailable. Trying the next model.",
                model,
            )

    raise ValueError(
        "AI service is temporarily busy. Please retry."
    )
