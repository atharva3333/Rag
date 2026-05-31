import { Send } from "lucide-react";

export default function ChatInput({ value, isLoading, onChange, onSubmit }) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex gap-3 border-t border-zinc-200 bg-white p-4"
    >
      <textarea
        className="min-h-12 flex-1 resize-none rounded-md border border-zinc-300 px-3 py-3 text-sm leading-5 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500"
        placeholder="Ask a question about your PDFs..."
        value={value}
        rows={1}
        onChange={(event) => onChange(event.target.value)}
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={isLoading || !value.trim()}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-zinc-950 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
        aria-label="Send question"
        title="Send question"
      >
        <Send className="h-5 w-5" aria-hidden="true" />
      </button>
    </form>
  );
}
