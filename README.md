# Local Chat-with-PDF RAG

A fully local PDF question-answering MVP built with FastAPI, React, ChromaDB, PyMuPDF, and Ollama.

## Prerequisites

- Python 3.10+
- Node.js 20+
- Ollama running locally
- Ollama models:

```powershell
ollama pull nomic-embed-text
ollama pull llama3.1:8b
```

## Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The API stores uploaded PDFs in `backend/uploads/` and persistent ChromaDB data in `backend/chroma_db/`.

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

- `POST /upload`: upload and index one PDF.
- `POST /chat`: ask a question using retrieved PDF chunks.
- `GET /documents`: list indexed PDF filenames.
- `GET /health`: basic API health check.

The default Ollama URL is `http://localhost:11434`. Override it with `OLLAMA_BASE_URL` if needed.
