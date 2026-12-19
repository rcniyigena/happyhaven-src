<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
 
- Serve the welcome video through asset pointers with WebM first and MP4 fallback so playback works across browser codec support without bundling large media.

- Keep service descriptions and referral information in the shared programs module so the homepage and programs page stay consistent.

- Editable site content comes from Lovable Cloud (site_content, services, gallery_photos, herald_issues) via `useSite()` in src/lib/site.ts, falling back to built-in defaults (src/lib/content.ts, programs.ts, media.ts) so static/self-hosted copies still render; add new editable text as a field in CONTENT_FIELDS rather than hard-coding it.
- Staff edit at /admin; only users with an admin or editor row in user_roles can write (RLS via is_editor). The bucket is private because public buckets are blocked, so uploads are served through the /media/* server route.
- Self-hosted copies read public content via get_public_site_content and public table projections; private uploads relay through the published /media/* route. The signed FAQ relay accepts only bounded conversation messages for the fixed site assistant, never caller-selected gateway models or options, because workspace inference belongs to this site's interface.
