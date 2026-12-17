
from uuid import UUID

from app.ai.embedding_service import generate_embeddings
from app.ai.resume_retriever import retrieve_relevant_chunks


RESUME_ID = UUID("e1dc5e5f-4cd3-407f-987e-a9bb5588c4f4")


if __name__ == "__main__":
    # JD requirement to search for
    requirement = "Python"

    # Generate query embedding
    embedding = generate_embeddings([requirement])[0]

    # Search relevant resume chunks
    results = retrieve_relevant_chunks(
        resume_id=RESUME_ID,
        requirement_embedding=embedding,
        top_k=3,
    )

    print(f"\nRequirement: {requirement}")
    print(f"Retrieved chunks: {len(results)}")

    for result in results:
        print("\n----------------------------")
        print("Chunk index:", result["chunk_index"])
        print("Similarity:", result["similarity_score"])
        print("Content:", result["content"])
