import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { signPublishedMedia } from "./media.functions";

export const CATEGORY_LABELS = {
  executive_board: "Executive Board",
  team_leaders: "Team Leaders",
  members: "Members",
} as const;
export type TeamCategory = keyof typeof CATEGORY_LABELS;
export const GALLERY_CATEGORIES = ["Events", "Workshops", "Activities", "Projects"] as const;

/** Paths starting with "/" or "http" are used as-is; other values are files in the private media bucket. */
export async function resolveMedia(value: string | null | undefined): Promise<string | null> {
  if (!value) return null;
  if (value.startsWith("/") || value.startsWith("http")) return value;
  const map = await signPublishedMedia({ data: { paths: [value] } });
  return map[value] ?? null;
}

export async function signedDoc(path: string | null | undefined) {
  if (!path) return null;
  const { data } = await supabase.storage.from("documents").createSignedUrl(path, 60 * 10);
  return data?.signedUrl ?? null;
}

export type Json = Record<string, any>;

export const contentQuery = queryOptions({
  queryKey: ["site_content"],
  queryFn: async () => {
    const { data, error } = await supabase.from("site_content").select("key,value");
    if (error) throw error;
    const map: Record<string, Json> = {};
    for (const row of data ?? []) map[row.key] = (row.value ?? {}) as Json;
    return map;
  },
});

export const specialtiesQuery = queryOptions({
  queryKey: ["specialties"],
  queryFn: async () => {
    const { data, error } = await supabase.from("specialties").select("*").order("sort");
    if (error) throw error;
    return data ?? [];
  },
});

export const teamQuery = queryOptions({
  queryKey: ["team"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("team_members")
      .select("*, specialties(name)")
      .order("sort");
    if (error) throw error;
    return Promise.all(
      (data ?? []).map(async (m) => ({ ...m, photo: await resolveMedia(m.photo_url) })),
    );
  },
});

export const galleryQuery = queryOptions({
  queryKey: ["gallery"],
  queryFn: async () => {
    const { data, error } = await supabase.from("gallery_images").select("*").order("sort");
    if (error) throw error;
    return Promise.all((data ?? []).map(async (g) => ({ ...g, src: await resolveMedia(g.image_url) })));
  },
});
