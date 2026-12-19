CREATE OR REPLACE FUNCTION public.get_public_site_content()
RETURNS TABLE (key text, value text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT sc.key, sc.value
  FROM public.site_content AS sc;
$$;

REVOKE ALL ON FUNCTION public.get_public_site_content() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_site_content() TO anon, authenticated;
