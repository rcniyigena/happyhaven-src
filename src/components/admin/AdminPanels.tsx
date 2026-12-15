import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CONTENT_FIELDS } from "@/lib/content";
import { SERVICE_ICONS, serviceIcon } from "@/lib/programs";
import { siteQuery, useSite } from "@/lib/site";
import { uploadMedia } from "./upload";

const input = "mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2 text-base";
const errText = (e: unknown) => (e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : "Something went wrong");

function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: siteQuery.queryKey });
}

/* ---------- Page text ---------- */
export function ContentPanel() {
  const { c } = useSite();
  const refresh = useRefresh();
  const groups = useMemo(() => [...new Set(CONTENT_FIELDS.map((f) => f.group))], []);
  const [group, setGroup] = useState(groups[0] ?? "");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const save = useMutation({
    mutationFn: async () => {
      const rows = Object.entries(draft).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
      if (!rows.length) return;
      const { error } = await supabase.from("site_content").upsert(rows);
      if (error) throw error;
    },
    onSuccess: async () => { await refresh(); setDraft({}); toast.success("Saved — the site is updated."); },
    onError: (e) => toast.error(errText(e)),
  });
  const dirty = Object.keys(draft).length;
  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <nav aria-label="Sections" className="flex gap-2 overflow-x-auto md:flex-col">
        {groups.map((g) => (
          <button key={g} onClick={() => setGroup(g)} className={`shrink-0 rounded-xl px-3 py-2 text-left text-sm font-medium ${g === group ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}>{g}</button>
        ))}
      </nav>
      <div className="space-y-5">
        {CONTENT_FIELDS.filter((f) => f.group === group).map((f) => {
          const value = draft[f.key] ?? c(f.key);
          const set = (v: string) => setDraft((d) => ({ ...d, [f.key]: v }));
          return (
            <label key={f.key} className="block text-sm font-medium">{f.label}
              {f.long ? <textarea rows={4} value={value} onChange={(e) => set(e.target.value)} className={input} /> : <input value={value} onChange={(e) => set(e.target.value)} className={input} />}
              {value !== f.value && <button type="button" onClick={() => set(f.value)} className="mt-1 text-xs font-normal text-muted-foreground hover:underline">Restore original text</button>}
            </label>
          );
        })}
        <div className="sticky bottom-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft">
          <button onClick={() => save.mutate()} disabled={!dirty || save.isPending} className="btn btn-primary">{save.isPending ? "Saving…" : "Save changes"}</button>
          {dirty > 0 && <button onClick={() => setDraft({})} className="text-sm text-muted-foreground hover:underline">Discard</button>}
          <span className="text-sm text-muted-foreground">{dirty ? `${dirty} unsaved change${dirty > 1 ? "s" : ""}` : "No unsaved changes"}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Generic list helpers ---------- */
type Table = "services" | "gallery_photos" | "herald_issues";
async function swapOrder(table: Table, ids: string[], i: number, j: number) {
  const a = ids[i], b = ids[j];
  if (!a || !b) return;
  const r1 = await supabase.from(table).update({ sort_order: j }).eq("id", a);
  const r2 = await supabase.from(table).update({ sort_order: i }).eq("id", b);
  if (r1.error) throw r1.error;
  if (r2.error) throw r2.error;
}
async function normalize(table: Table, ids: string[]) {
  await Promise.all(ids.map((id, i) => supabase.from(table).update({ sort_order: i }).eq("id", id)));
}
function MoveButtons({ onUp, onDown, first, last }: { onUp: () => void; onDown: () => void; first: boolean; last: boolean }) {
  return (
    <span className="flex gap-1">
      <button aria-label="Move up" disabled={first} onClick={onUp} className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-30"><ArrowUp className="size-4" /></button>
      <button aria-label="Move down" disabled={last} onClick={onDown} className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-30"><ArrowDown className="size-4" /></button>
    </span>
  );
}
function useListOps(table: Table, ids: string[]) {
  const refresh = useRefresh();
  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    try { await fn(); await refresh(); if (ok) toast.success(ok); } catch (e) { toast.error(errText(e)); }
  };
  return {
    run,
    move: (i: number, d: number) => run(async () => { await normalize(table, ids); await swapOrder(table, ids, i, i + d); }),
    remove: (id: string, label: string) => {
      if (!window.confirm(`Delete “${label}”? This can't be undone.`)) return;
      void run(async () => { const { error } = await supabase.from(table).delete().eq("id", id); if (error) throw error; }, "Deleted.");
    },
  };
}

/* ---------- Services ---------- */
function ServiceForm({ initial, onSave, onCancel }: { initial: { icon: string; title: string; body: string }; onSave: (v: { icon: string; title: string; body: string }) => Promise<void>; onCancel: () => void }) {
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSave(v); setBusy(false); }}>
      <label className="block text-sm font-medium">Name<input required value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} className={input} /></label>
      <label className="block text-sm font-medium">Description<textarea required rows={5} value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} className={input} /></label>
      <fieldset><legend className="text-sm font-medium">Icon</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {Object.entries(SERVICE_ICONS).map(([name, Icon]) => (
            <button type="button" key={name} aria-label={name} aria-pressed={v.icon === name} onClick={() => setV({ ...v, icon: name })} className={`grid size-10 place-items-center rounded-xl border ${v.icon === name ? "border-primary bg-secondary text-primary" : "border-border"}`}><Icon className="size-5" /></button>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2"><button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : "Save"}</button><button type="button" onClick={onCancel} className="btn btn-outline">Cancel</button></div>
    </form>
  );
}

export function ServicesPanel() {
  const { services } = useSite();
  const ids = services.map((s) => s.id);
  const ops = useListOps("services", ids);
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">These show on the homepage and the Our Programs page, in this order.</p>
        <button onClick={() => setEditing("new")} className="btn btn-primary"><Plus className="size-4" />Add service</button>
      </div>
      {editing === "new" && (
        <div className="rounded-2xl border border-primary bg-card p-5">
          <ServiceForm initial={{ icon: "sparkles", title: "", body: "" }} onCancel={() => setEditing(null)}
            onSave={(v) => ops.run(async () => { const { error } = await supabase.from("services").insert({ ...v, sort_order: services.length }); if (error) throw error; setEditing(null); }, "Service added.")} />
        </div>
      )}
      <ul className="space-y-3">
        {services.map((s, i) => {
          const Icon = serviceIcon(s.icon);
          return (
            <li key={s.id} className="rounded-2xl border border-border bg-card p-5">
              {editing === s.id ? (
                <ServiceForm initial={s} onCancel={() => setEditing(null)}
                  onSave={(v) => ops.run(async () => { const { error } = await supabase.from("services").update(v).eq("id", s.id); if (error) throw error; setEditing(null); }, "Service saved.")} />
              ) : (
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                  <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span>
                  <div className="min-w-0"><h3 className="font-semibold">{s.title}</h3><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.body}</p></div>
                  <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1">
                    <MoveButtons first={i === 0} last={i === services.length - 1} onUp={() => ops.move(i, -1)} onDown={() => ops.move(i, 1)} />
                    <button onClick={() => setEditing(s.id)} className="btn btn-outline">Edit</button>
                    <button aria-label={`Delete ${s.title}`} onClick={() => ops.remove(s.id, s.title)} className="grid size-9 place-items-center rounded-lg border border-border text-destructive"><Trash2 className="size-4" /></button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Gallery ---------- */
export function GalleryPanel() {
  const { gallery } = useSite();
  const ids = gallery.map((g) => g.id);
  const ops = useListOps("gallery_photos", ids);
  const [busy, setBusy] = useState(false);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    await ops.run(async () => {
      let order = gallery.length;
      for (const file of Array.from(files)) {
        const url = await uploadMedia(file, "gallery");
        const { error } = await supabase.from("gallery_photos").insert({ url, alt: "Happy Haven community moment", sort_order: order++ });
        if (error) throw error;
      }
    }, `${files.length} photo${files.length > 1 ? "s" : ""} added.`);
    setBusy(false);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{gallery.length} photos on the Gallery page.</p>
        <label className="btn btn-primary cursor-pointer"><Upload className="size-4" />{busy ? "Uploading…" : "Upload photos"}
          <input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {gallery.map((g, i) => (
          <li key={g.id} className="overflow-hidden rounded-2xl border border-border bg-card">
            <img src={g.url} alt={g.alt} loading="lazy" className="aspect-square w-full object-cover" />
            <div className="space-y-2 p-3">
              <input aria-label="Photo description" defaultValue={g.alt} onBlur={(e) => { const alt = e.target.value.trim(); if (alt && alt !== g.alt) void ops.run(async () => { const { error } = await supabase.from("gallery_photos").update({ alt }).eq("id", g.id); if (error) throw error; }, "Description saved."); }} className="w-full rounded-lg border border-input bg-background px-2 py-1.5 text-sm" />
              <div className="flex justify-between">
                <MoveButtons first={i === 0} last={i === gallery.length - 1} onUp={() => ops.move(i, -1)} onDown={() => ops.move(i, 1)} />
                <button aria-label="Delete photo" onClick={() => ops.remove(g.id, "this photo")} className="grid size-9 place-items-center rounded-lg border border-border text-destructive"><Trash2 className="size-4" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Herald ---------- */
export function HeraldPanel() {
  const { herald } = useSite();
  const ids = herald.map((h) => h.id);
  const ops = useListOps("herald_issues", ids);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [pdf, setPdf] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!pdf) return;
    setBusy(true);
    await ops.run(async () => {
      const pdf_url = await uploadMedia(pdf, "herald");
      const cover_url = cover ? await uploadMedia(cover, "herald") : "";
      await Promise.all(ids.map((id, i) => supabase.from("herald_issues").update({ sort_order: i + 1 }).eq("id", id)));
      const { error } = await supabase.from("herald_issues").insert({ title, subtitle, pdf_url, cover_url, sort_order: 0 });
      if (error) throw error;
      setTitle(""); setSubtitle(""); setPdf(null); setCover(null);
      (e.target as HTMLFormElement).reset();
    }, "Issue published as the latest.");
    setBusy(false);
  }
  return (
    <div className="space-y-6">
      <form onSubmit={add} className="grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-2">
        <h3 className="font-semibold md:col-span-2">Add a new issue (it becomes the latest)</h3>
        <label className="block text-sm font-medium">Title<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Spring 2027" className={input} /></label>
        <label className="block text-sm font-medium">Short note<input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="e.g. Issue 7" className={input} /></label>
        <label className="block text-sm font-medium">PDF file<input required type="file" accept="application/pdf" onChange={(e) => setPdf(e.target.files?.[0] ?? null)} className={input} /></label>
        <label className="block text-sm font-medium">Cover image (optional)<input type="file" accept="image/*" onChange={(e) => setCover(e.target.files?.[0] ?? null)} className={input} /></label>
        <div className="md:col-span-2"><button disabled={busy} className="btn btn-primary"><Upload className="size-4" />{busy ? "Uploading…" : "Publish issue"}</button></div>
      </form>
      <ul className="space-y-3">
        {herald.map((h, i) => (
          <li key={h.id} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card p-3 sm:grid-cols-[56px_minmax(0,1fr)_auto]">
            {h.cover_url ? <img src={h.cover_url} alt="" className="aspect-[8.5/11] w-14 rounded-lg object-cover object-top" /> : <span className="aspect-[8.5/11] w-14 rounded-lg bg-secondary" />}
            <div className="min-w-0"><p className="truncate font-semibold">{h.title}{i === 0 && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-primary">Latest</span>}</p><a href={h.pdf_url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">{h.subtitle || "Open PDF"}</a></div>
            <div className="col-span-2 flex gap-2 sm:col-span-1">
              <MoveButtons first={i === 0} last={i === herald.length - 1} onUp={() => ops.move(i, -1)} onDown={() => ops.move(i, 1)} />
              <button aria-label={`Delete ${h.title}`} onClick={() => ops.remove(h.id, h.title)} className="grid size-9 place-items-center rounded-lg border border-border text-destructive"><Trash2 className="size-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Editors (admins only) ---------- */
export function EditorsPanel() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["editors"],
    queryFn: async () => { const { data, error } = await supabase.rpc("list_editors"); if (error) throw error; return data ?? []; },
  });
  const [email, setEmail] = useState("");
  const act = async (fn: "add_editor" | "remove_editor", e: string, ok: string) => {
    const { error } = await supabase.rpc(fn, { _email: e });
    if (error) { toast.error(error.message); return; }
    toast.success(ok);
    await qc.invalidateQueries({ queryKey: ["editors"] });
  };
  return (
    <div className="max-w-2xl space-y-6">
      <form onSubmit={async (e) => { e.preventDefault(); await act("add_editor", email, "Editor added."); setEmail(""); }} className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-semibold">Add a staff editor</h3>
        <p className="mt-1 text-sm text-muted-foreground">They create an account on the sign-in page with this email. Once they confirm their email, they can edit the site.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <input type="email" required aria-label="Staff email" placeholder="name@happyhaven.info" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-base" />
          <button className="btn btn-primary"><Plus className="size-4" />Add</button>
        </div>
      </form>
      {list.isError && <p className="text-sm text-destructive">{errText(list.error)}</p>}
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {(list.data ?? []).map((r) => (
          <li key={r.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <div className="min-w-0"><p className="truncate font-medium">{r.email}</p><p className="text-sm text-muted-foreground">{r.status}</p></div>
            {r.status.includes("admin") ? <span className="text-xs text-muted-foreground">Administrator</span> :
              <button onClick={() => { if (window.confirm(`Remove ${r.email}?`)) void act("remove_editor", r.email, "Removed."); }} className="btn btn-outline">Remove</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
