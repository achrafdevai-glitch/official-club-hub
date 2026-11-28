import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      <span className="size-1.5 rounded-full bg-accent" />{children}
    </span>
  );
}
export function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </div>
  );
}
export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="bg-hero text-ink-foreground">
      <div className="mx-auto max-w-7xl px-4 py-20 md:py-28 animate-rise">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</span>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold md:text-6xl">{title}</h1>
        {sub && <p className="mt-4 max-w-2xl text-ink-foreground/75">{sub}</p>}
      </div>
    </section>
  );
}
export function Loading() {
  return <div className="flex justify-center py-16 text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{children}</div>;
}
export function StatusBadge({ status }: { status: string }) {
  const cls = status === "accepted" ? "bg-success/15 text-success" : status === "rejected" ? "bg-destructive/15 text-destructive" : "bg-warning/20 text-foreground";
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${cls}`}>{status}</span>;
}
