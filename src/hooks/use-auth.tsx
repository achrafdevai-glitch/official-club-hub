import type { ReactNode } from "react";
import { useFrontend } from "@/lib/frontend-store";
export function AuthProvider({ children }: { children: ReactNode }) { return <>{children}</>; }
export function useAuth() { const state = useFrontend(); return { user: state.signedIn ? { id: "frontend-user", email: state.profile.email } : null, isAdmin: true, loading: false }; }
