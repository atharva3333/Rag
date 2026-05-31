from pathlib import Path

import fitz


def extract_pdf_pages(pdf_path: Path) -> list[dict]:
    """Extract text per page from a PDF with PyMuPDF."""
    pages: list[dict] = []

    with fitz.open(pdf_path) as document:
        for page_index, page in enumerate(document, start=1):
            text = page.get_text("text").strip()
            if text:
                pages.append({"page_number": page_index, "text": text})

    return pages


def chunk_pages(
    pages: list[dict],
    filename: str,
    chunk_size: int = 500,
    overlap: int = 100,
) -> list[dict]:
    if overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    chunks: list[dict] = []
    step = chunk_size - overlap

    for page in pages:
        text = " ".join(page["text"].split())
        start = 0
        page_chunk_index = 0

        while start < len(text):
            chunk_text = text[start : start + chunk_size].strip()
            if chunk_text:
                chunk_id = f"{filename}:p{page['page_number']}:c{page_chunk_index}"
                chunks.append(
                    {
                        "id": chunk_id,
                        "text": chunk_text,
                        "metadata": {
                            "filename": filename,
                            "page_number": page["page_number"],
                            "chunk_id": chunk_id,
                        },
                    }
                )

            start += step
            page_chunk_index += 1

    return chunks
