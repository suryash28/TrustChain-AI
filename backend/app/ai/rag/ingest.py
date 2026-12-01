import json
from pathlib import Path

import faiss
import numpy as np
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
from langchain_text_splitters import RecursiveCharacterTextSplitter


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[4]

KNOWLEDGE_BASE = PROJECT_ROOT / "knowledge_base"
RAG_DIR = Path(__file__).resolve().parent

INDEX_PATH = RAG_DIR / "product_index.faiss"
METADATA_PATH = RAG_DIR / "product_metadata.json"

MODEL_NAME = "all-MiniLM-L6-v2"


class RAGIngestion:

    def __init__(self):
        self.model = SentenceTransformer(MODEL_NAME)

        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=80,
            separators=["\n\n", "\n", ". ", " ", ""]
        )

    def read_documents(self):
        documents = []

        for file_path in KNOWLEDGE_BASE.iterdir():

            if file_path.suffix.lower() == ".txt":
                text = file_path.read_text(encoding="utf-8")

                documents.append({
                    "source": file_path.name,
                    "source_type": "text",
                    "page": None,
                    "text": text
                })

            elif file_path.suffix.lower() == ".pdf":
                reader = PdfReader(str(file_path))

                for page_number, page in enumerate(reader.pages, start=1):
                    text = page.extract_text() or ""

                    if text.strip():
                        documents.append({
                            "source": file_path.name,
                            "source_type": "pdf",
                            "page": page_number,
                            "text": text
                        })

        return documents

    def create_chunks(self, documents):
        chunks = []

        for document in documents:

            text_chunks = self.splitter.split_text(
                document["text"]
            )

            for chunk_number, chunk_text in enumerate(text_chunks):

                chunks.append({
                    "chunk_id": f'{document["source"]}_{chunk_number}',
                    "source": document["source"],
                    "source_type": document["source_type"],
                    "page": document["page"],
                    "chunk_number": chunk_number,
                    "text": chunk_text
                })

        return chunks

    def build_index(self, chunks):

        if not chunks:
            raise ValueError(
                "No document chunks found. Add PDF or TXT files."
            )

        texts = [chunk["text"] for chunk in chunks]

        embeddings = self.model.encode(
            texts,
            convert_to_numpy=True,
            show_progress_bar=True
        )

        embeddings = np.asarray(
            embeddings,
            dtype=np.float32
        )

        # Normalize for cosine similarity using inner product
        faiss.normalize_L2(embeddings)

        dimension = embeddings.shape[1]

        index = faiss.IndexFlatIP(dimension)
        index.add(embeddings)

        faiss.write_index(index, str(INDEX_PATH))

        with open(METADATA_PATH, "w", encoding="utf-8") as file:
            json.dump(
                chunks,
                file,
                indent=4,
                ensure_ascii=False
            )

        return len(chunks)

    def run(self):

        KNOWLEDGE_BASE.mkdir(
            parents=True,
            exist_ok=True
        )

        print("Reading policy documents...")

        documents = self.read_documents()

        if not documents:
            raise ValueError("No PDF or TXT documents found.")

        print(f"Documents loaded: {len(documents)}")

        print("Creating document chunks...")

        chunks = self.create_chunks(documents)

        print(f"Chunks created: {len(chunks)}")

        print("Generating embeddings and building FAISS index...")

        total = self.build_index(chunks)

        print("RAG ingestion completed successfully!")
        print(f"Total indexed chunks: {total}")
        print(f"FAISS index: {INDEX_PATH}")
        print(f"Metadata: {METADATA_PATH}")


if __name__ == "__main__":
    ingestion = RAGIngestion()
    ingestion.run()