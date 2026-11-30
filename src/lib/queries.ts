import { queryOptions } from "@tanstack/react-query";
import { localSpecialties } from "./frontend-store";
export const CATEGORY_LABELS = { executive_board: "Executive Board", team_leaders: "Team Leaders", members: "Members" } as const;
export type TeamCategory = keyof typeof CATEGORY_LABELS;
export const GALLERY_CATEGORIES = ["Events", "Workshops", "Activities", "Projects"] as const;
export type Json = Record<string, any>;
export async function resolveMedia(value: string | null | undefined): Promise<string | null> { return value?.startsWith("/") ? value : null; }
export async function signedDoc(_path: string | null | undefined): Promise<string | null> { return null; }
export const contentQuery = queryOptions({ queryKey: ["site_content"], queryFn: async (): Promise<Record<string, Json>> => ({
  home: { heroTitle: "CIA — AI-HOUSE", heroSubtitle: "Tissemsilt University’s student community for technology, creativity and collaboration.", intro: "We bring students together to learn, create projects and share ideas across six specialties.", joinTitle: "Join our community", joinText: "Bring your curiosity, build your skills and create something meaningful with us." },
  about: { intro: "CIA is the AI-HOUSE student club of Tissemsilt University.", history: "Our community connects students through practical projects, workshops and shared learning.", vision: "A student community that turns curiosity into innovation.", mission: "Learn together, create projects and connect students across six specialties.", goals: ["Develop practical skills", "Build collaborative projects", "Share knowledge"], values: ["Creativity", "Collaboration", "Curiosity"] },
  contact: { email: "club-ai@univ-tissemsilt.dz", location: "AI-HOUSE, Tissemsilt University" },
  stats: { items: [{ value: "6", label: "Specialties" }, { value: "3", label: "Vibe Coding days" }] },
  achievements: { items: [{ year: "2026", title: "Three-day Vibe Coding course under AI-House, taught by president Mehloul Achraf." }] },
}) });
export const specialtiesQuery = queryOptions({ queryKey: ["specialties"], queryFn: async () => localSpecialties.map((s, sort) => ({ ...s, sort })) });
export const teamQuery = queryOptions({ queryKey: ["team"], queryFn: async () => [
  { id: "1", full_name: "Mehloul Achraf", position: "President", category: "executive_board", bio: "2nd place nationally in programming (2026). Full-stack developer, startup founder and freelancer with clients in 5+ countries.", photo: "/team/president.jpg", photo_url: "/team/president.jpg", specialties: { name: localSpecialties[0]?.name ?? "" }, featured: true, specialty_id: "1", sort: 0 },
  { id: "2", full_name: "Kamar Mekouar", position: "Vice President & Head of Media", category: "executive_board", bio: "University activities coordinator and sports ambassador.", photo: "/team/vice-president.jpg", photo_url: "/team/vice-president.jpg", specialties: { name: localSpecialties[4]?.name ?? "" }, featured: true, specialty_id: "5", sort: 1 },
  ...["team_leaders", "members"].map((category, i) => ({ id: String(i + 3), full_name: "", position: "", category, bio: "", photo: "/logo.png", photo_url: "/logo.png", specialties: null, featured: true, specialty_id: null, sort: i + 2 })),
] });
export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: async () => [
  ...[1, 2].map((i) => ({ id: String(i), title: "Vibe Coding · AI-House · Three-day course", category: "Workshops", src: `/gallery/vibe-coding-${i}.jpg`, image_url: `/gallery/vibe-coding-${i}.jpg`, media_type: "image", sort: i })),
  ...[1, 2, 3].map((i) => ({ id: String(i + 2), title: `Vibe Coding · Video ${i}`, category: "Workshops", src: `/gallery/vibe-coding-video-${i}.mp4`, image_url: `/gallery/vibe-coding-video-${i}.mp4`, media_type: "video", sort: i + 2 })),
] });
