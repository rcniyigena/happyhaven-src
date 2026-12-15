DROP POLICY "Public can read" ON public.site_content;
DROP POLICY "Signed-in can read" ON public.site_content;
REVOKE SELECT ON public.site_content FROM anon;
CREATE POLICY "Editors read" ON public.site_content FOR SELECT TO authenticated USING ((select public.is_editor((select auth.uid()))));
DROP POLICY "Anyone can read site media" ON storage.objects;
DROP POLICY "Signed-in can read site media" ON storage.objects;