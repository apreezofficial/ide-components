import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { IconClose, IconSparkle } from "./Icons";

export interface AiMessage {
  id: number;
  role: "user" | "assistant" | "error";
  text: string;
}

export interface AiRequest {
  prompt: string;
  /** Change this to send the prompt again, even when the text is the same. */
  nonce: number;
}

export interface AiPanelProps {
  /** Sends one prompt to a model and resolves with the reply. Throw an Error for failures. */
  onAsk: (prompt: string) => Promise<string>;
  onClose: () => void;
  /** A prompt to send from outside, such as an AI menu item. */
  request?: AiRequest | null;
  /** Shown above the chat, for example the open file's name. */
  contextLabel?: string | null;
  /** Model name shown in the header. */
  modelLabel?: string;
  title?: string;
}

let messageSeq = 0;

/**
 * A chat panel for an assistant. It only shows the conversation; the model
 * call is yours, passed in as onAsk. While a reply is pending the input is
 * disabled. Enter sends, Shift+Enter adds a new line.
 */
export function AiPanel({ onAsk, onClose, request, contextLabel, modelLabel, title = "Assistant" }: AiPanelProps) {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const lastNonce = useRef<number | null>(null);

  const send = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setMessages((m) => [...m, { id: messageSeq++, role: "user", text: prompt }]);
    setBusy(true);
    try {
      const reply = await onAsk(prompt);
      setMessages((m) => [...m, { id: messageSeq++, role: "assistant", text: reply }]);
    } catch (err) {
      const text = err instanceof Error ? err.message : "The assistant could not answer.";
      setMessages((m) => [...m, { id: messageSeq++, role: "error", text }]);
    } finally {
      setBusy(false);
    }
  };

  // Run a prompt sent from outside (an AI menu item), once per nonce.
  useEffect(() => {
    if (!request || request.nonce === lastNonce.current) return;
    lastNonce.current = request.nonce;
    send(request.prompt);
    // send is recreated each render; the nonce is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, busy]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft;
    setDraft("");
    send(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(e as unknown as FormEvent);
    }
  };

  return (
    <aside className="ai" aria-label={title}>
      <header className="ai__header">
        <IconSparkle size={16} />
        <div className="ai__titles">
          <span className="ai__title">{title}</span>
          {modelLabel && <span className="ai__model">{modelLabel}</span>}
        </div>
        <button type="button" className="ai__close" aria-label="Close assistant" onClick={onClose}>
          <IconClose size={14} />
        </button>
      </header>

      {contextLabel && <div className="ai__context">Context: {contextLabel}</div>}

      <div ref={listRef} className="ai__messages" role="log" aria-live="polite">
        {messages.length === 0 && <p className="ai__empty">Ask about the open file, or use the AI menu.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`ai__msg ai__msg--${m.role}`}>
            {m.text}
          </div>
        ))}
        {busy && <div className="ai__msg ai__msg--assistant ai__msg--pending">Thinking…</div>}
      </div>

      <form className="ai__form" onSubmit={submit}>
        <textarea
          className="ai__input"
          rows={2}
          value={draft}
          placeholder="Ask a question"
          aria-label="Message the assistant"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
        />
        <button type="submit" className="login__submit ai__send" disabled={busy || !draft.trim()}>
          Send
        </button>
      </form>
    </aside>
  );
}
