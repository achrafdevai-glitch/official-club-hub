import { useSyncExternalStore } from "react";

export type Profile = { first_name: string; last_name: string; date_of_birth: string; major: string; academic_year: string; interests: string; bio: string; email: string };
export type Application = { certificate: File; photo: File; specialties: string[]; experience: string; status: "pending" | "accepted" | "rejected" };
export type FrontendState = { signedIn: boolean; profile: Profile; front: File | null; back: File | null; application: Application | null };
const initial: FrontendState = { signedIn: false, profile: { first_name: "", last_name: "", date_of_birth: "", major: "", academic_year: "", interests: "", bio: "", email: "" }, front: null, back: null, application: null };
let state = initial;
const listeners = new Set<() => void>();
export const getFrontendState = () => state;
export function updateFrontend(patch: Partial<FrontendState>) { state = { ...state, ...patch }; listeners.forEach((fn) => fn()); }
export function resetFrontend() { state = initial; listeners.forEach((fn) => fn()); }
export function useFrontend() { return useSyncExternalStore((fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; }, getFrontendState, () => initial); }

export const localSpecialties = [
  { id: "1", slug: "software", name: "Software Development", description: "Build useful applications and digital products." },
  { id: "2", slug: "cs-network", name: "CS / Network", description: "Explore computing, systems and connected networks." },
  { id: "3", slug: "3d-marketing", name: "3D Design / Digital Marketing", description: "Create digital experiences and reach new audiences." },
  { id: "4", slug: "drones", name: "Drones / Aerospace", description: "Explore flight, engineering and aerospace projects." },
  { id: "5", slug: "media", name: "Media / Creative Design", description: "Tell stories through visual media and design." },
  { id: "6", slug: "events", name: "Events / Communication", description: "Bring our community together." },
];