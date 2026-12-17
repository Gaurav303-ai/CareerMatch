
from app.ai.embedding_service import generate_embeddings

texts = [
    "Built REST APIs using FastAPI and Python.",
    "Developed an Android application using React Native."
]

embeddings = generate_embeddings(texts)

print("Total embeddings:", len(embeddings))

for index, embedding in enumerate(embeddings):
    print(f"\nEmbedding {index}:")
    print("Dimensions:", len(embedding))
    print("First 5 values:", embedding[:5])
