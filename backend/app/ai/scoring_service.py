
from collections import Counter


STATUS_POINTS = {
    "matched": 1.0,
    "partial": 0.5,
    "missing": 0.0,
}


def calculate_score(results: list[dict]) -> dict:
    if not results:
        raise ValueError("No evaluated requirements available")

    total_points = 0.0
    status_counts = Counter()

    for result in results:
        status = result.get("match_status")

        if status not in STATUS_POINTS:
            raise ValueError(f"Invalid match status: {status}")

        total_points += STATUS_POINTS[status]
        status_counts[status] += 1

    total_requirements = len(results)

    score = (total_points / total_requirements) * 100

    return {
        "overall_score": round(score, 2),
        "total_requirements": total_requirements,
        "matched_count": status_counts["matched"],
        "partial_count": status_counts["partial"],
        "missing_count": status_counts["missing"],
    }
