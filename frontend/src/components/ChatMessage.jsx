export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <article className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-3xl rounded-md px-4 py-3 ${
          isUser
            ? "bg-zinc-950 text-white"
            : "border border-zinc-200 bg-white text-zinc-900"
        }`}
      >
        <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
        {!isUser && message.sources?.length ? (
          <div className="mt-4 space-y-2 border-t border-zinc-200 pt-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Sources
            </div>
            {message.sources.map((source, index) => (
              <details
                key={`${source.metadata.chunk_id}-${index}`}
                className="rounded-md bg-zinc-50 px-3 py-2"
              >
                <summary className="cursor-pointer text-sm font-medium text-zinc-700">
                  {source.metadata.filename}, page {source.metadata.page_number}
                </summary>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {source.text}
                </p>
              </details>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
