import { useEffect, useRef, useState } from "react";

import ChatInput from "../components/ChatInput.jsx";
import ChatMessage from "../components/ChatMessage.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { askQuestion, fetchDocuments, uploadPdf } from "../services/api.js";

export default function ChatPage() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Upload a PDF, then ask a question about its contents.",
      sources: [],
    },
  ]);
  const [question, setQuestion] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    fetchDocuments()
      .then(setDocuments)
      .catch(() => setDocuments([]));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setIsUploading(true);

    try {
      const results = [];
      for (const file of files) {
        setUploadStatus(`Processing ${file.name}...`);
        results.push(await uploadPdf(file));
      }

      const chunkCount = results.reduce((total, item) => total + item.chunks, 0);
      setUploadStatus(`Indexed ${chunkCount} chunks from ${results.length} PDF(s).`);
      setDocuments(await fetchDocuments());
    } catch (error) {
      setUploadStatus(error.response?.data?.detail || "Upload failed.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isLoading) return;

    setQuestion("");
    setMessages((current) => [
      ...current,
      { role: "user", content: trimmedQuestion },
    ]);
    setIsLoading(true);

    try {
      const response = await askQuestion(trimmedQuestion);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.answer,
          sources: response.sources,
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error.response?.data?.detail ||
            "I could not generate an answer right now.",
          sources: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-100 text-zinc-950 lg:flex-row">
      <Sidebar
        documents={documents}
        isUploading={isUploading}
        uploadStatus={uploadStatus}
        onUpload={handleUpload}
      />
      <main className="flex min-h-0 flex-1 flex-col">
        <div className="border-b border-zinc-200 bg-white px-5 py-4">
          <h2 className="text-base font-semibold">Chat</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Answers are grounded in the top retrieved PDF chunks.
          </p>
        </div>

        <section className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-4xl flex-col gap-4">
            {messages.map((message, index) => (
              <ChatMessage key={index} message={message} />
            ))}
            {isLoading ? (
              <div className="max-w-3xl rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500">
                Generating answer...
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>
        </section>

        <div className="mx-auto w-full max-w-4xl">
          <ChatInput
            value={question}
            isLoading={isLoading}
            onChange={setQuestion}
            onSubmit={handleSubmit}
          />
        </div>
      </main>
    </div>
  );
}
