from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import requests

try:
    from .chroma_store import ChromaStore
    from .pdf_parser import chunk_pages, extract_pdf_pages
except ImportError:
    from chroma_store import ChromaStore
    from pdf_parser import chunk_pages, extract_pdf_pages


OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
EMBED_MODEL = os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text")
CHAT_MODEL = os.getenv("OLLAMA_CHAT_MODEL", "llama3.1:8b")


class OllamaError(RuntimeError):
    pass


class RAGService:
    def __init__(self, uploads_dir: Path, chroma_dir: Path) -> None:
        uploads_dir.mkdir(parents=True, exist_ok=True)
        self.uploads_dir = uploads_dir
        self.store = ChromaStore(chroma_dir)

    def ingest_pdf(self, pdf_path: Path) -> dict[str, Any]:
        pages = extract_pdf_pages(pdf_path)
        chunks = chunk_pages(pages, filename=pdf_path.name)

        if not chunks:
            return {"filename": pdf_path.name, "pages": len(pages), "chunks": 0}

        embeddings = [self.embed_text(chunk["text"]) for chunk in chunks]
        self.store.add_chunks(chunks, embeddings)

        return {"filename": pdf_path.name, "pages": len(pages), "chunks": len(chunks)}

    def answer_question(self, question: str, top_k: int = 5) -> dict[str, Any]:
        query_embedding = self.embed_text(question)
        sources = self.store.query(query_embedding, n_results=top_k)

        if not sources:
            return {
                "answer": "I do not have enough context from the uploaded PDFs to answer that.",
                "sources": [],
            }

        prompt = self._build_prompt(question, sources)
        answer = self.generate_answer(prompt)

        return {"answer": answer, "sources": sources}

    def embed_text(self, text: str) -> list[float]:
        try:
            response = requests.post(
                f"{OLLAMA_BASE_URL}/api/embeddings",
                json={"model": EMBED_MODEL, "prompt": text},
                timeout=120,
            )
            response.raise_for_status()
        except requests.RequestException as exc:
            raise OllamaError(
                f"Could not reach Ollama embeddings model '{EMBED_MODEL}'. "
                "Make sure Ollama is running and the model is pulled."
            ) from exc

        embedding = response.json().get("embedding")
        if not embedding:
            raise OllamaError("Ollama returned an empty embedding.")
        return embedding

    def generate_answer(self, prompt: str) -> str:
        try:
            response = requests.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={"model": CHAT_MODEL, "prompt": prompt, "stream": False},
                timeout=180,
            )
            response.raise_for_status()
        except requests.RequestException as exc:
            raise OllamaError(
                f"Could not reach Ollama chat model '{CHAT_MODEL}'. "
                "Make sure Ollama is running and the model is pulled."
            ) from exc

        return response.json().get("response", "").strip()

    def list_documents(self) -> list[str]:
        return self.store.list_documents()

    @staticmethod
    def _build_prompt(question: str, sources: list[dict[str, Any]]) -> str:
        context_blocks = []
        for index, source in enumerate(sources, start=1):
            metadata = source["metadata"]
            label = (
                f"Source {index}: {metadata.get('filename')} "
                f"page {metadata.get('page_number')} chunk {metadata.get('chunk_id')}"
            )
            context_blocks.append(f"{label}\n{source['text']}")

        context = "\n\n".join(context_blocks)
        return f"""You are a local PDF question-answering assistant.
Answer the user's question using only the context below.
If the context does not contain the answer, say: "I could not find that information in the uploaded PDFs."
Cite the relevant source filename and page in your answer when possible.

Context:
{context}

Question:
{question}

Answer:"""
