import { supabase } from "@/integrations/supabase/client";

/** Uploads a file to the site-media bucket and returns the site path that serves it (see src/routes/media.$.tsx). */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return `/media/${path}`;
}
