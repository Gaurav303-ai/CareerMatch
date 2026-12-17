
from uuid import UUID

from app.ai.jd_processor import process_job_description


JOB_ID = UUID("75efc1c3-40c7-448b-9a5d-3d1ade19c7b4")


if __name__ == "__main__":
    result = process_job_description(JOB_ID)

    print("\nExtracted requirements:")
    for category, items in result["requirements"].items():
        print(f"\n{category.upper()}:")
        for item in items:
            print(f"- {item}")

    print("\nTotal individual requirements:",
          len(result["requirement_items"]))

    print("\nEmbedding dimensions:")
    for item in result["requirement_items"]:
        print(item["text"], len(item["embedding"]))
