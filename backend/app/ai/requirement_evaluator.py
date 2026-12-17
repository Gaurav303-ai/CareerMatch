
import json

from app.ai.llm_service import generate_text


def evaluate_requirement(
    requirement: str,
    category: str,
    resume_chunks: list[dict],
) -> dict:

    evidence = []

    for index, chunk in enumerate(resume_chunks, start=1):
        evidence.append({
            "chunk_number": index,
            "content": chunk["content"],
        })

   
    prompt = f"""
You are an expert technical recruiter evaluating a candidate
against a specific job requirement.

Your task is to make an accurate, evidence-based evaluation.

JOB REQUIREMENT:
{requirement}

CATEGORY:
{category}

RESUME EVIDENCE:
{json.dumps(evidence, ensure_ascii=False)}

EVALUATION INSTRUCTIONS:

Follow this evaluation process internally:

1. Understand the job requirement and identify what it expects.
2. Examine each provided resume evidence carefully.
3. Identify direct and indirect evidence relevant to the requirement.
4. Check whether the evidence demonstrates actual knowledge,
   practical implementation, or only a skill mention.
5. Compare the available evidence with the requirement.
6. Decide whether the requirement is matched, partially matched,
   or missing.
7. Ensure your conclusion is supported by the resume evidence.

MATCH CLASSIFICATION:

- matched: Strong and explicit evidence that the candidate
  satisfies the requirement.
- partial: Some relevant evidence exists, but it does not
  sufficiently establish the full requirement.
- missing: No relevant supporting evidence is available.

IMPORTANT RULES:

- Never invent candidate skills or experience.
- A skill mentioned only in the technical skills section
  should generally be classified as partial, not matched.
- Matched requires clear evidence of practical use or
  implementation, unless the requirement only asks for
  familiarity or knowledge.
- Related technologies alone do not prove experience
  with the requested technology.
- Prefer project implementation evidence over simple skill mentions.
- Do not penalize the candidate for information absent from
  retrieved chunks unless the evidence is sufficient to
  establish that the requirement is unmet.
- Quote evidence exactly from the supplied resume chunks.
- If no supporting evidence exists, evidence_text must be null.
RETURN ONLY VALID JSON:

{{
    "match_status": "matched",
    "explanation": "Concise evidence-based explanation",
    "evidence_text": "Exact supporting resume text or null"
}}
"""


    response = generate_text(prompt)

    try:
        result = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError(
            "Gemini returned invalid JSON during requirement evaluation"
        ) from exc

    allowed_statuses = {"matched", "partial", "missing"}

    if not isinstance(result, dict):
        raise ValueError("Invalid evaluation response")

    if result.get("match_status") not in allowed_statuses:
        raise ValueError("Invalid match status returned by Gemini")

    if not isinstance(result.get("explanation"), str):
        raise ValueError("Invalid evaluation explanation")

    evidence_text = result.get("evidence_text")

    if evidence_text is not None and not isinstance(evidence_text, str):
        raise ValueError("Invalid evidence text")

    if result["match_status"] == "missing":
        result["evidence_text"] = None

    return result
