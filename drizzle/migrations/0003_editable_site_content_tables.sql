CREATE TYPE public.app_role AS ENUM ('admin', 'editor');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.is_editor(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin','editor'))
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.is_editor(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_editor(uuid) TO authenticated, service_role;

CREATE TABLE public.editor_invites (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.editor_invites TO service_role;
ALTER TABLE public.editor_invites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.grant_roles_for_confirmed_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NULL THEN RETURN NEW; END IF;
  IF lower(NEW.email) = 'info@happyhaven.info' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  IF EXISTS (SELECT 1 FROM public.editor_invites WHERE email = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'editor') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_confirmed
AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.grant_roles_for_confirmed_user();

CREATE OR REPLACE FUNCTION public.list_editors()
RETURNS TABLE (email text, status text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Only admins can manage editors'; END IF;
  RETURN QUERY
    SELECT u.email::text, string_agg(r.role::text, ', ')
    FROM public.user_roles r JOIN auth.users u ON u.id = r.user_id GROUP BY u.email
    UNION ALL
    SELECT i.email, 'invited (not signed up yet)'::text FROM public.editor_invites i
    WHERE NOT EXISTS (SELECT 1 FROM auth.users u JOIN public.user_roles r ON r.user_id = u.id WHERE lower(u.email) = i.email);
END $$;

CREATE OR REPLACE FUNCTION public.add_editor(_email text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(trim(_email));
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Only admins can manage editors'; END IF;
  IF e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
  INSERT INTO public.editor_invites (email) VALUES (e) ON CONFLICT DO NOTHING;
  INSERT INTO public.user_roles (user_id, role)
    SELECT id, 'editor' FROM auth.users WHERE lower(email) = e AND email_confirmed_at IS NOT NULL
    ON CONFLICT DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION public.remove_editor(_email text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(trim(_email));
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Only admins can manage editors'; END IF;
  DELETE FROM public.editor_invites WHERE email = e;
  DELETE FROM public.user_roles WHERE role = 'editor' AND user_id IN (SELECT id FROM auth.users WHERE lower(email) = e);
END $$;
REVOKE EXECUTE ON FUNCTION public.list_editors() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.add_editor(text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.remove_editor(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_editors(), public.add_editor(text), public.remove_editor(text) TO authenticated;

CREATE TABLE public.site_content (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'sparkles',
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  alt text NOT NULL DEFAULT 'Happy Haven community moment',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.herald_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  pdf_url text NOT NULL,
  cover_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX services_sort_idx ON public.services (sort_order);
CREATE INDEX gallery_photos_sort_idx ON public.gallery_photos (sort_order);
CREATE INDEX herald_issues_sort_idx ON public.herald_issues (sort_order);

GRANT SELECT ON public.site_content, public.services, public.gallery_photos, public.herald_issues TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_content, public.services, public.gallery_photos, public.herald_issues TO authenticated;
GRANT ALL ON public.site_content, public.services, public.gallery_photos, public.herald_issues TO service_role;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['site_content','services','gallery_photos','herald_issues'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Public can read" ON public.%I FOR SELECT TO anon USING (true)', t);
    EXECUTE format('CREATE POLICY "Signed-in can read" ON public.%I FOR SELECT TO authenticated USING (true)', t);
    EXECUTE format('CREATE POLICY "Editors insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select public.is_editor((select auth.uid()))))', t);
    EXECUTE format('CREATE POLICY "Editors update" ON public.%I FOR UPDATE TO authenticated USING ((select public.is_editor((select auth.uid())))) WITH CHECK ((select public.is_editor((select auth.uid()))))', t);
    EXECUTE format('CREATE POLICY "Editors delete" ON public.%I FOR DELETE TO authenticated USING ((select public.is_editor((select auth.uid()))))', t);
  END LOOP;
END $$;

CREATE POLICY "Editors upload site media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-media' AND (select public.is_editor((select auth.uid()))));
CREATE POLICY "Editors update site media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-media' AND (select public.is_editor((select auth.uid()))));
CREATE POLICY "Editors delete site media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-media' AND (select public.is_editor((select auth.uid()))));
CREATE POLICY "Anyone can read site media" ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'site-media');
CREATE POLICY "Signed-in can read site media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-media');

INSERT INTO public.gallery_photos (url, alt, sort_order) VALUES
('/__l5e/assets-v1/8bc130fe-b424-4162-a0f4-2075a2c590a1/happy-haven-gallery-1.jpg', 'Happy Haven community moment', 0),
('/__l5e/assets-v1/fb475782-5997-4289-977d-b24bddb7a28e/happy-haven-gallery-2.jpg', 'Happy Haven community moment', 1),
('/__l5e/assets-v1/6396d4c7-beaa-4bed-8b59-e1468e68a61f/happy-haven-gallery-3.jpg', 'Happy Haven community moment', 2),
('/__l5e/assets-v1/9277d7d3-e557-4137-858a-a3344d20e0e1/happy-haven-gallery-4.jpg', 'Happy Haven community moment', 3),
('/__l5e/assets-v1/82a91c6a-3bcd-4e9e-b921-82b0c53c4f87/happy-haven-gallery-5.jpg', 'Happy Haven community moment', 4),
('/__l5e/assets-v1/fe40cc42-5999-4cc0-96f0-cf2f13d0eb1d/happy-haven-gallery-9.jpg', 'Happy Haven community moment', 5),
('/__l5e/assets-v1/886dd20d-c6db-4ca0-8800-c0dc05a68571/happy-haven-gallery-10.jpg', 'Happy Haven community moment', 6),
('/__l5e/assets-v1/a50b9ee2-e5b2-46a6-8baf-37ae23d3217f/happy-haven-gallery-11.jpg', 'Happy Haven community moment', 7),
('/__l5e/assets-v1/8d53bf69-e16e-4a73-8780-3fe7d46107b3/happy-haven-gallery-12.jpg', 'Happy Haven community moment', 8),
('/__l5e/assets-v1/520a4258-69a4-41c3-bde0-4b46c78d96f4/happy-haven-gallery-15.jpg', 'Happy Haven community moment', 9),
('/__l5e/assets-v1/7074f61b-6fd7-434a-a253-1327a0bece74/happy-haven-gallery-16.jpg', 'Happy Haven community moment', 10),
('/__l5e/assets-v1/dfb2edf0-dee6-4536-ad52-3e6ee4a812c1/happy-haven-gallery-17.jpg', 'Happy Haven community moment', 11),
('/__l5e/assets-v1/5f580e70-0959-462f-bb15-607adf0ac538/happy-haven-gallery-18.jpg', 'Happy Haven community moment', 12),
('/__l5e/assets-v1/6bd27d73-4fcb-4c7e-90cd-bb429cdbf3d8/happy-haven-gallery-19.jpg', 'Happy Haven community moment', 13),
('/__l5e/assets-v1/6957e8c3-2f21-4fd7-8fd0-119e15bfd582/happy-haven-gallery-20.jpg', 'Happy Haven community moment', 14),
('/__l5e/assets-v1/c825a103-76d5-4c61-b26e-d0a7ae4a231e/happy-haven-gallery-22.jpg', 'Happy Haven community moment', 15),
('/__l5e/assets-v1/ce3748ad-2c2f-4eba-88b9-89d58030b1b7/happy-haven-gallery-23.jpg', 'Happy Haven community moment', 16),
('/__l5e/assets-v1/a8b7f161-735c-495e-9ef1-ffc1797b937e/happy-haven-gallery-24.jpg', 'Happy Haven community moment', 17);
INSERT INTO public.herald_issues (title, subtitle, pdf_url, cover_url, sort_order) VALUES
('Consumer Handbook · 2025', 'Updated edition', '/__l5e/assets-v1/2bf476d8-5f90-4e3b-a245-73f839f53078/consumer-handbook-2025.pdf', '/__l5e/assets-v1/027f3c08-5380-4a65-84db-49c06023da81/consumer-handbook-2025-cover.jpg', 0),
('April – May 2021', 'Spring issue', '/__l5e/assets-v1/e497d2e3-8aba-48f2-bded-ec94d288ae82/herald-2021-04.pdf', '/__l5e/assets-v1/633cbfb4-cdd1-43bd-bf22-fbb45080ddf9/herald-2021-04-cover.jpg', 1),
('December 2020', 'Issue 6', '/__l5e/assets-v1/c7b8537c-1331-4573-9e4e-ac16457b3b9d/herald-2020-12.pdf', '/__l5e/assets-v1/02113456-be11-416b-a9d7-42d778fa1071/herald-2020-12-cover.jpg', 2),
('November 2020', 'Issue 5', '/__l5e/assets-v1/bf12d153-ec79-4dd4-aabd-491f686e3f3c/herald-2020-11.pdf', '/__l5e/assets-v1/37e8b4ae-b3a2-4bab-ba97-b990f84e321f/herald-2020-11-cover.jpg', 3),
('October 2020', 'Issue 4', '/__l5e/assets-v1/1301c42c-9def-4351-851a-a541c18985a5/herald-2020-10.pdf', '/__l5e/assets-v1/d779a8d6-75cd-454d-a204-19944d559de3/herald-2020-10-cover.jpg', 4),
('September 2020', 'Issue 3', '/__l5e/assets-v1/1c694263-d278-46df-9d88-5c6291964451/herald-2021-09.pdf', '/__l5e/assets-v1/5f66541f-ebb6-4809-8287-8385270373bd/herald-2021-09-cover.jpg', 5),
('August 2020', 'Issue 2', '/__l5e/assets-v1/17195520-feac-4f11-83c0-0eb1cb860592/herald-2020-08.pdf', '/__l5e/assets-v1/620405b8-3158-4bdc-8c59-fe80324c736c/herald-2020-08-cover.jpg', 6);
INSERT INTO public.services (icon, title, body, sort_order) VALUES
('home', 'Group home living', 'Group homes across Lewiston/Auburn with 24-hour supervision. Living-skills training, health care coordination, help with finances, and a Program Supervisor coordinating each person’s plan.', 0),
('users', 'Community inclusion', 'Goal-centered, individualized daily living skills training that builds independence and participation in the community. Available 24 hours a day, seven days a week, based on each person’s plan and approved hours.', 1),
('heart-handshake', 'Shared living', 'Live with a carefully chosen provider or family who supports daily routines, community involvement, and personal goals — a stable, family-style home. Available through HCBS Section 21 and 29 waivers.', 2),
('clock', 'Quarter-hour in-home supports', 'Trained Direct Support Professionals come to your home to help with cooking, cleaning, getting dressed, or building daily living skills — support when you need it. Available through Section 21 and 29 waivers.', 3),
('sparkles', 'Community integration', 'We help each person invite family, friends, and neighbors for meals, celebrations, and shared interests — strengthening natural supports and relationships. Visitors are always welcome.', 4),
('car', 'Transportation', 'Rides to community activities, day programs, family visits, and medical appointments — plus support using buses, taxis, and rideshare to build independence.', 5),
('shield-check', 'High risk behavioral support', 'We serve individuals with intellectual and developmental disabilities who have high-risk behaviors, building positive support plans and crisis prevention plans around them.', 6),
('briefcase', 'Integrated employment services', 'Happy Haven empowers individuals with intellectual and developmental disabilities and autism to pursue meaningful, competitive employment within their communities. Through personalized career planning, job development, on-the-job coaching, and ongoing employment support, we help individuals build skills, achieve greater independence, and thrive in inclusive workplaces that align with their interests, strengths, and personal goals. Counties served: Androscoggin and surrounding counties, including Cumberland, Oxford, Franklin, Kennebec, and Sagadahoc.', 7);