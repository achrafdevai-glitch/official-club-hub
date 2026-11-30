import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { resetFrontend } from "@/lib/frontend-store";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/team", label: "Our Team" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
  { to: "/join", label: "Join Us" },
] as const;

export function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    resetFrontend();
    navigate({ to: "/auth", replace: true });
  };
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const signOut = useSignOut();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center px-4 lg:flex lg:justify-between">
        <Link to="/" aria-label="Home" className="rounded-lg bg-card px-2 py-1"><Logo className="h-9" /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              activeProps={{ className: "!text-primary ring-1 ring-accent" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              {isAdmin && <Button asChild variant="ghost" size="sm"><Link to="/admin">Admin</Link></Button>}
              <Button asChild size="sm" variant="outline"><Link to="/dashboard">My account</Link></Button>
              <Button size="sm" variant="ghost" onClick={signOut}>Log out</Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost"><Link to="/auth">Log in</Link></Button>
              <Button asChild size="sm" className="rounded-full"><Link to="/register">Create account</Link></Button>
            </>
          )}
        </div>
        <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
      </div>
      {open && (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 font-medium">{n.label}</Link>
          ))}
          <div className="mt-2 flex flex-wrap gap-2">
            {user ? (
              <>
                {isAdmin && <Button asChild size="sm" variant="ghost"><Link to="/admin" onClick={() => setOpen(false)}>Admin</Link></Button>}
                <Button asChild size="sm" variant="outline"><Link to="/dashboard" onClick={() => setOpen(false)}>My account</Link></Button>
                <Button size="sm" variant="ghost" onClick={signOut}>Log out</Button>
              </>
            ) : (
              <>
                <Button asChild size="sm" variant="outline"><Link to="/auth" onClick={() => setOpen(false)}>Log in</Link></Button>
                <Button asChild size="sm"><Link to="/register" onClick={() => setOpen(false)}>Create account</Link></Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
