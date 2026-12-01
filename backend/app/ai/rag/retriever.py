import json
from pathlib import Path

import faiss
import numpy as np
from sentence_transformers import SentenceTransformer


RAG_DIR = Path(__file__).resolve().parent

INDEX_PATH = RAG_DIR / "product_index.faiss"
METADATA_PATH = RAG_DIR / "product_metadata.json"

MODEL_NAME = "all-MiniLM-L6-v2"


class RAGRetriever:

    def __init__(self):
        if not INDEX_PATH.exists():
            raise FileNotFoundError(
                f"FAISS index not found: {INDEX_PATH}"
            )

        if not METADATA_PATH.exists():
            raise FileNotFoundError(
                f"Metadata file not found: {METADATA_PATH}"
            )

        self.model = SentenceTransformer(MODEL_NAME)

        self.index = faiss.read_index(str(INDEX_PATH))

        with open(METADATA_PATH, "r", encoding="utf-8") as file:
            self.metadata = json.load(file)

    def search(self, query: str, top_k: int = 3):

        if not query or not query.strip():
            raise ValueError("Search query cannot be empty.")

        if top_k < 1:
            raise ValueError("top_k must be at least 1.")

        query_embedding = self.model.encode(
            [query],
            convert_to_numpy=True
        )

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        faiss.normalize_L2(query_embedding)

        scores, indices = self.index.search(
            query_embedding,
            min(top_k, len(self.metadata))
        )

        results = []

        for score, index_position in zip(scores[0], indices[0]):

            if index_position < 0:
                continue

            chunk = self.metadata[int(index_position)]

            results.append({
                "chunk_id": chunk["chunk_id"],
                "source": chunk["source"],
                "source_type": chunk["source_type"],
                "page": chunk["page"],
                "chunk_number": chunk["chunk_number"],
                "text": chunk["text"],
                "similarity_score": round(float(score), 4)
            })

        return results


if __name__ == "__main__":

    retriever = RAGRetriever()

    test_query = (
        "Customer received a damaged product "
        "and wants a refund. What evidence is required?"
    )

    results = retriever.search(test_query, top_k=3)

    print("\n========== RETRIEVAL RESULTS ==========\n")

    for number, result in enumerate(results, start=1):

        print(f"Result {number}")
        print(f"Source: {result['source']}")
        print(f"Chunk: {result['chunk_id']}")
        print(f"Similarity: {result['similarity_score']}")
        print(f"Content: {result['text']}")
        print("-" * 60)