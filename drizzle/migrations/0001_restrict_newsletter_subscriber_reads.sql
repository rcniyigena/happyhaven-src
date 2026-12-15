DROP POLICY IF EXISTS "Authenticated users can read subscribers" ON public.newsletter_subscribers;
REVOKE SELECT ON public.newsletter_subscribers FROM authenticated;