import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, MessageCircleQuestion, Send, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { askFaq } from "@/lib/faq.functions";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What services does Happy Haven offer?",
  "How do I refer someone?",
  "Which areas do you serve?",
];

export function FaqChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, busy]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const answer = await askFaq({ data: { messages: next.slice(-12) } });
      setMessages([...next, { role: "assistant", content: answer }]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't answer just now. Please try again, or call us at (207) 241-0274.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close the Happy Haven assistant" : "Ask the Happy Haven assistant"}
        className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift transition hover:scale-105"
      >
        {open ? <X className="size-6" /> : <MessageCircleQuestion className="size-6" />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Happy Haven assistant"
          className="fixed bottom-24 right-5 z-40 flex h-[min(32rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
        >
          <div className="bg-deep px-5 py-4 text-deep-foreground">
            <p className="font-display text-lg font-medium">Happy Haven assistant</p>
            <p className="mt-0.5 text-xs opacity-80">
              Ask about our services, referrals, and areas served — in any language. Please don’t share
              personal or health details here.
            </p>
          </div>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Hi! How can I help you today?</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => void send(s)}
                    className="block w-full rounded-xl border border-border bg-secondary px-3 py-2 text-left text-sm font-medium text-secondary-foreground transition hover:border-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                  {m.content}
                </div>
              ) : (
                <div key={i} className="prose prose-sm mr-auto max-w-[90%] text-sm leading-relaxed text-foreground [&_p]:my-1.5">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              ),
            )}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Thinking…
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border p-3">
            <label htmlFor="faq-input" className="sr-only">
              Type your question
            </label>
            <input
              id="faq-input"
              maxLength={2000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              className="h-11 flex-1 rounded-full border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send question"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
