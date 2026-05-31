from pathlib import Path
from typing import Any

import chromadb


class ChromaStore:
    def __init__(self, persist_dir: Path, collection_name: str = "pdf_chunks") -> None:
        persist_dir.mkdir(parents=True, exist_ok=True)
        self.client = chromadb.PersistentClient(path=str(persist_dir))
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"},
        )

    def add_chunks(self, chunks: list[dict], embeddings: list[list[float]]) -> None:
        if not chunks:
            return

        self.collection.upsert(
            ids=[chunk["id"] for chunk in chunks],
            documents=[chunk["text"] for chunk in chunks],
            embeddings=embeddings,
            metadatas=[chunk["metadata"] for chunk in chunks],
        )

    def query(self, embedding: list[float], n_results: int = 5) -> list[dict[str, Any]]:
        result = self.collection.query(
            query_embeddings=[embedding],
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )

        documents = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        distances = result.get("distances", [[]])[0]

        sources: list[dict[str, Any]] = []
        for document, metadata, distance in zip(documents, metadatas, distances):
            sources.append(
                {
                    "text": document,
                    "metadata": metadata,
                    "score": 1 - float(distance),
                }
            )

        return sources

    def list_documents(self) -> list[str]:
        result = self.collection.get(include=["metadatas"])
        filenames = {
            metadata.get("filename")
            for metadata in result.get("metadatas", [])
            if metadata and metadata.get("filename")
        }
        return sorted(filenames)
