import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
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
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) { toast.error("Invalid email or password."); return; }
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
      setBusy(false);
      if (error) { toast.error("Could not send the reset email. Please try again."); return; }
      toast.success("If an account exists, a password reset link has been sent.");
    }
  };
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-muted/40 px-4 py-16">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-3xl border border-border bg-card p-8 shadow-sm">
        <Logo className="mx-auto h-14" />
        <h1 className="text-center font-display text-2xl font-bold">{mode === "login" ? "Log in to your account" : "Reset your password"}</h1>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        {mode === "login" && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>}
        <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Please wait..." : mode === "login" ? "Log in" : "Send reset link"}</Button>
        <div className="flex justify-between text-sm">
          <button type="button" className="text-muted-foreground hover:text-primary" onClick={() => setMode(mode === "login" ? "forgot" : "login")}>{mode === "login" ? "Forgot password?" : "Back to log in"}</button>
          <Link to="/register" className="font-medium text-primary">Create account</Link>
        </div>
      </form>
    </div>
  );
}
