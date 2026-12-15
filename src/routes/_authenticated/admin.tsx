import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ContentPanel, EditorsPanel, GalleryPanel, HeraldPanel, ServicesPanel } from "@/components/admin/AdminPanels";
import logo from "@/assets/logo.jpg";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Website admin — Happy Haven" },
      { name: "description", content: "Update the Happy Haven website." },
      { property: "og:title", content: "Website admin — Happy Haven" },
      { property: "og:description", content: "Update the Happy Haven website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const TABS = [
  { id: "text", label: "Page text" },
  { id: "services", label: "Services" },
  { id: "gallery", label: "Gallery" },
  { id: "herald", label: "Our Herald" },
  { id: "editors", label: "Staff editors", adminOnly: true },
] as const;
type TabId = (typeof TABS)[number]["id"];

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<TabId>("text");
  const roles = useQuery({
    queryKey: ["my-roles", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (error) throw error;
      return data.map((r) => r.role);
    },
  });
  const isAdmin = roles.data?.includes("admin") ?? false;
  const canEdit = isAdmin || (roles.data?.includes("editor") ?? false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={logo} alt="" className="h-9 w-auto shrink-0 rounded-lg" />
            <div className="min-w-0"><p className="truncate font-display text-lg font-semibold">Website admin</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" target="_blank" className="btn btn-outline hidden sm:inline-flex"><ExternalLink className="size-4" />View site</Link>
            <button onClick={signOut} className="btn btn-outline"><LogOut className="size-4" />Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        {roles.isPending ? <p className="text-muted-foreground">Loading…</p> : !canEdit ? (
          <div className="max-w-lg rounded-3xl border border-border bg-card p-8">
            <h1 className="font-display text-2xl font-medium">You don’t have editing access yet</h1>
            <p className="mt-2 text-muted-foreground">Ask a Happy Haven administrator to add {user.email} as a staff editor, then refresh this page.</p>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="What to edit" className="flex gap-2 overflow-x-auto border-b border-border pb-3">
              {TABS.filter((t) => !("adminOnly" in t) || isAdmin).map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${tab === t.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>{t.label}</button>
              ))}
            </div>
            <div className="mt-6">
              {tab === "text" && <ContentPanel />}
              {tab === "services" && <ServicesPanel />}
              {tab === "gallery" && <GalleryPanel />}
              {tab === "herald" && <HeraldPanel />}
              {tab === "editors" && isAdmin && <EditorsPanel />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
