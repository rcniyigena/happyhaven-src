import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Happy Haven" },
      { name: "description", content: "Choose a new password for your Happy Haven staff account." },
      { property: "og:title", content: "Set a new password — Happy Haven" },
      { property: "og:description", content: "Choose a new password for your Happy Haven staff account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setErr(error.message);
    await navigate({ to: "/admin" });
  }
  return (
    <main className="grid min-h-screen place-items-center bg-secondary px-4 font-sans">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl border border-border bg-card p-8 shadow-soft">
        <h1 className="font-display text-3xl font-medium">Set a new password</h1>
        <label className="block text-sm font-medium">New password
          <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base" />
        </label>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button className="btn btn-primary w-full">Save password</button>
      </form>
    </main>
  );
}
