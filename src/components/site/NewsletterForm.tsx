import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setStatus("error");
      setMessage("Please tick the consent box so we may email you.");
      return;
    }
    setStatus("sending");
    setMessage("");
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: email.trim().toLowerCase(), consent: true });
    if (error) {
      setStatus("error");
      setMessage(
        error.code === "23505"
          ? "This email is already subscribed — thank you!"
          : "Something went wrong. Please try again in a moment.",
      );
      return;
    }
    setStatus("done");
    setEmail("");
    setConsent(false);
  };

  if (status === "done") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-secondary p-5 text-secondary-foreground">
        <CheckCircle2 className="size-6 shrink-0 text-primary" />
        <p className="font-medium">You’re subscribed! Watch your inbox for the next Happy Haven Herald.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-12 flex-1 rounded-full border border-input bg-card px-5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button type="submit" disabled={status === "sending"} className="btn btn-primary disabled:opacity-60">
          {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Subscribe
        </button>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
        />
        <span>
          I consent to Happy Haven sending me the Herald newsletter and occasional updates by email. I can
          unsubscribe at any time.
        </span>
      </label>
      {status === "error" && message && <p className="text-sm font-medium text-destructive">{message}</p>}
    </form>
  );
}
