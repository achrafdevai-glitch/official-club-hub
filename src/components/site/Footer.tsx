import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { contentQuery } from "@/lib/queries";
import { Logo } from "./Logo";
import { NAV } from "./Header";
import { Socials } from "./Socials";

export function Footer() {
  const { data } = useQuery(contentQuery);
  const c = data?.["contact"] ?? {};
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <div className="inline-block rounded-xl bg-card p-2"><Logo className="h-10" /></div>
          <p className="mt-4 max-w-xs text-sm text-ink-foreground/70">The official AI-HOUSE student club of Tissemsilt University.</p>
        </div>
        <div>
          <h3 className="font-display font-semibold">Explore</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-ink-foreground/70">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} className="hover:text-accent">{n.label}</Link></li>)}
          </ul>
        </div>
        <div className="text-sm text-ink-foreground/70">
          <h3 className="font-display font-semibold text-ink-foreground">Contact</h3>
          <p className="mt-3">{c["email"]}</p>
          {c["phone"] && <p>{c["phone"]}</p>}
          <p>{c["location"]}</p>
          <Socials contact={c} className="mt-4" />
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-5 text-center text-xs text-ink-foreground/50">© {new Date().getFullYear()} CIA — AI-HOUSE Tissemsilt University</div>
    </footer>
  );
}
