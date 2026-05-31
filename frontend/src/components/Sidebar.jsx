import { FileText, Upload } from "lucide-react";

export default function Sidebar({
  documents,
  isUploading,
  uploadStatus,
  onUpload,
}) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-zinc-200 bg-white lg:w-80">
      <div className="border-b border-zinc-200 px-5 py-4">
        <h1 className="text-lg font-semibold text-zinc-950">Local PDF RAG</h1>
        <p className="mt-1 text-sm text-zinc-500">Ollama + ChromaDB</p>
      </div>

      <div className="px-5 py-4">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-100">
          <Upload className="h-4 w-4" aria-hidden="true" />
          {isUploading ? "Processing..." : "Upload PDF"}
          <input
            className="sr-only"
            type="file"
            accept="application/pdf"
            multiple
            onChange={onUpload}
            disabled={isUploading}
          />
        </label>
        {uploadStatus ? (
          <p className="mt-3 text-sm text-zinc-600">{uploadStatus}</p>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Uploaded PDFs
        </div>
        {documents.length === 0 ? (
          <p className="rounded-md bg-zinc-50 p-3 text-sm text-zinc-500">
            No PDFs uploaded yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {documents.map((document) => (
              <li
                key={document}
                className="flex items-center gap-2 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-700"
              >
                <FileText className="h-4 w-4 shrink-0 text-zinc-500" />
                <span className="truncate" title={document}>
                  {document}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
