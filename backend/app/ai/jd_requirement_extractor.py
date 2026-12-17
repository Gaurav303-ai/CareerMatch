
import json

from app.ai.llm_service import generate_text


def extract_requirements(job_description: str) -> dict:
    prompt = f"""
You are an expert job description analyzer.

Extract requirements from the following job description.

Return ONLY valid JSON with exactly these four keys:
{{
    "skills": [],
    "experience": [],
    "qualifications": [],
    "responsibilities": []
}}

Rules:
1. Extract only information explicitly mentioned in the job description.
2. Keep technical skills atomic where possible (e.g. Python, FastAPI, RAG).
3. Do not invent or assume requirements.
4. Use concise strings.
5. If a category has no relevant information, return an empty list.

JOB DESCRIPTION:
{job_description}
"""

    response = generate_text(prompt)

    try:
        requirements = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError(
            "Gemini returned invalid JSON while extracting requirements"
        ) from exc

    expected_keys = {
        "skills",
        "experience",
        "qualifications",
        "responsibilities",
    }

    if not isinstance(requirements, dict):
        raise ValueError("Invalid requirements format")

    if not expected_keys.issubset(requirements.keys()):
        raise ValueError("Gemini response is missing requirement categories")

    for key in expected_keys:
        if not isinstance(requirements[key], list):
            raise ValueError(f"Invalid format for requirement category: {key}")

        if not all(isinstance(item, str) for item in requirements[key]):
            raise ValueError(f"Invalid items in requirement category: {key}")

    return {
        key: requirements[key]
        for key in expected_keys
    }
