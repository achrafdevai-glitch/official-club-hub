import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Signs media-bucket files, but only ones referenced by published gallery or team records. */
export const signPublishedMedia = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ paths: z.array(z.string().min(1).max(500)).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const paths = [...new Set(data.paths)];
    if (!paths.length) return {} as Record<string, string>;
    const [g, t] = await Promise.all([
      supabaseAdmin.from("gallery_images").select("image_url").in("image_url", paths),
      supabaseAdmin.from("team_members").select("photo_url").in("photo_url", paths),
    ]);
    const allowed = [...new Set([...(g.data ?? []).map((r) => r.image_url), ...(t.data ?? []).map((r) => r.photo_url as string)])];
    if (!allowed.length) return {} as Record<string, string>;
    const { data: signed } = await supabaseAdmin.storage.from("media").createSignedUrls(allowed, 60 * 60 * 24);
    const out: Record<string, string> = {};
    for (const s of signed ?? []) if (s.path && s.signedUrl) out[s.path] = s.signedUrl;
    return out;
  });
