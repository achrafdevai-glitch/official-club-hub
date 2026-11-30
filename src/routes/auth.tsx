import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { getFrontendState, updateFrontend } from "@/lib/frontend-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Log in", "Log in to your CIA club account."),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "login") {
      const current = getFrontendState();
      updateFrontend({ signedIn: true, profile: { ...current.profile, email: email.trim() } });
      setBusy(false);
      toast.success("Preview session opened. No account authentication occurred.");
      navigate({ to: "/dashboard" });
    } else {
      setBusy(false);
      toast.info("No email was sent. Open the reset preview to continue.");
      navigate({ to: "/reset-password" });
    }
  };
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-muted/40 px-4 py-16">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-3xl border border-border glass-panel p-5 sm:p-8">
        <Logo className="mx-auto h-14" />
        <p className="text-center text-xs text-muted-foreground">Frontend only · No real authentication</p>
        <h1 className="text-center font-display text-2xl font-bold">{mode === "login" ? "Log in to your account" : "Reset your password"}</h1>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        {mode === "login" && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Please wait..." : mode === "login" ? "Log in" : "Send reset link"}</Button>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <Button type="button" variant="link" className="h-auto justify-start px-0 text-muted-foreground" onClick={() => setMode(mode === "login" ? "forgot" : "login")}>{mode === "login" ? "Forgot password?" : "Back to log in"}</Button>
          <Link to="/register" className="font-medium text-primary">Create account</Link>
        </div>
        <Button asChild variant="outline" className="w-full"><Link to="/admin">Admin dashboard</Link></Button>
      </form>
    </div>
  );
}
