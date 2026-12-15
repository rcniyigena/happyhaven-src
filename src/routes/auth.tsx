import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/logo.jpg";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff sign in — Happy Haven" },
      { name: "description", content: "Sign in to update the Happy Haven website." },
      { property: "og:title", content: "Staff sign in — Happy Haven" },
      { property: "og:description", content: "Sign in to update the Happy Haven website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/admin" });
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
        if (error) throw error;
        setMsg({ ok: true, text: "Check your email and click the confirmation link, then sign in." });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMsg({ ok: true, text: "If that email has an account, a reset link is on its way." });
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-secondary px-4 py-12 font-sans text-foreground">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-soft">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logo} alt="Happy Haven logo" className="h-10 w-auto rounded-lg" />
          <span className="font-display text-lg font-semibold">Happy Haven</span>
        </Link>
        <h1 className="mt-6 font-display text-3xl font-medium">
          {mode === "in" ? "Staff sign in" : mode === "up" ? "Create staff account" : "Reset password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Only staff added by an administrator can edit the website.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base" />
          </label>
          {mode !== "reset" && (
            <label className="block text-sm font-medium">Password
              <input type="password" required minLength={8} autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base" />
            </label>
          )}
          {msg && <p role="status" className={`text-sm ${msg.ok ? "text-primary" : "text-destructive"}`}>{msg.text}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}
          </button>
        </form>
        <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
          {mode !== "in" && <button onClick={() => setMode("in")} className="text-primary hover:underline">Back to sign in</button>}
          {mode === "in" && <button onClick={() => setMode("up")} className="text-primary hover:underline">Create an account</button>}
          {mode === "in" && <button onClick={() => setMode("reset")} className="text-muted-foreground hover:underline">Forgot password?</button>}
        </div>
      </div>
    </main>
  );
}
