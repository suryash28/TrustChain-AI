
import json
from functools import lru_cache
from pathlib import Path


RAG_DIR = Path(__file__).resolve().parent

INDEX_PATH = RAG_DIR / "product_index.faiss"
METADATA_PATH = RAG_DIR / "product_metadata.json"

MODEL_NAME = "all-MiniLM-L6-v2"


@lru_cache(maxsize=1)
def load_rag_resources():
    """
    Load the embedding model, FAISS index and metadata once.
    Heavy ML dependencies are imported only when RAG is first used.
    """

    if not INDEX_PATH.exists():
        raise FileNotFoundError(
            f"FAISS index not found: {INDEX_PATH}"
        )

    if not METADATA_PATH.exists():
        raise FileNotFoundError(
            f"Metadata file not found: {METADATA_PATH}"
        )

    # Lazy imports: avoid loading heavy ML libraries at API startup.
    import faiss
    import numpy as np
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(MODEL_NAME)

    index = faiss.read_index(str(INDEX_PATH))

    with open(METADATA_PATH, "r", encoding="utf-8") as file:
        metadata = json.load(file)

    return model, index, metadata, faiss, np


class RAGRetriever:

    def __init__(self):

        (
            self.model,
            self.index,
            self.metadata,
            self.faiss,
            self.np,
        ) = load_rag_resources()

    def search(self, query: str, top_k: int = 3):

        if not query or not query.strip():
            raise ValueError("Search query cannot be empty.")

        if top_k < 1:
            raise ValueError("top_k must be at least 1.")

        query_embedding = self.model.encode(
            [query],
            convert_to_numpy=True
        )

        query_embedding = self.np.asarray(
            query_embedding,
            dtype=self.np.float32
        )

        self.faiss.normalize_L2(query_embedding)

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

    test_queries = [
        "Refund eligibility within 7 calendar days of product delivery",
        "Damaged product refund clear photographs of product and packaging",
        "Refund approval sufficient reliable evidence and policy requirements",
    ]

    for query in test_queries:

        print("\n" + "=" * 80)
        print(f"QUERY: {query}")
        print("=" * 80)

        results = retriever.search(query, top_k=6)

        for number, result in enumerate(results, start=1):

            print(f"\nResult {number}")
            print(f"Source: {result['source']}")
            print(f"Chunk ID: {result['chunk_id']}")
            print(f"Similarity: {result['similarity_score']}")
            print(f"Content: {result['text']}")
            print("-" * 60)
