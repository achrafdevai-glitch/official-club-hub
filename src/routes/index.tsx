import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Code2, Network, Box, Plane, Palette, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contentQuery, specialtiesQuery, teamQuery, galleryQuery } from "@/lib/queries";
import { SectionTitle, Loading } from "@/components/site/ui";
import { TeamCard } from "@/components/site/TeamCard";
import { Socials } from "@/components/site/Socials";
import { Logo } from "@/components/site/Logo";
import { pageHead } from "@/lib/head";

export const ICONS: Record<string, typeof Code2> = { software: Code2, "cs-network": Network, "3d-marketing": Box, drones: Plane, media: Palette, events: Megaphone };

export const Route = createFileRoute("/")({
  head: () => pageHead("Home", "CIA — the AI-HOUSE student club of Tissemsilt University. Six specialties, one community of builders."),
  component: Index,
});

function Index() {
  const { data: content } = useQuery(contentQuery);
  const { data: specs } = useQuery(specialtiesQuery);
  const { data: team } = useQuery(teamQuery);
  const { data: gallery } = useQuery(galleryQuery);
  const h = content?.["home"] ?? {};
  const stats: { label: string; value: string }[] = content?.["stats"]?.["items"] ?? [];
  const c = content?.["contact"] ?? {};
  const featured = (team ?? []).filter((m) => m.featured).slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden bg-hero text-ink-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:py-28 lg:grid-cols-[1.2fr_1fr]">
          <div className="animate-rise">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">AI-HOUSE // Tissemsilt University</span>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] md:text-7xl">{h["heroTitle"] ?? "Build. Learn. Innovate."}</h1>
            <p className="mt-6 max-w-xl text-lg text-ink-foreground/75">{h["heroSubtitle"]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow"><Link to="/join">Join the club <ArrowUpRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10"><Link to="/about">Discover us</Link></Button>
            </div>
          </div>
          <div className="animate-rise space-y-4 [animation-delay:150ms]">
            <div className="rounded-3xl bg-card p-8 shadow-glow"><Logo className="mx-auto h-28 md:h-36" /></div>
            <div className="grid grid-cols-2 gap-3 rounded-3xl border border-ink-foreground/15 bg-ink-foreground/5 p-5 backdrop-blur">
              {stats.map((s) => (
                <div key={s.label}><div className="font-display text-3xl font-bold text-accent">{s.value}</div><div className="text-sm text-ink-foreground/70">{s.label}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <SectionTitle eyebrow="Who we are" title="A community that learns by building" />
        <p className="mt-6 text-lg text-muted-foreground">{h["intro"]}</p>
      </section>

      <section className="bg-muted/50 py-20">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle eyebrow="Specialties" title="Six ways to make an impact" />
          {!specs ? <Loading /> : (
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {specs.map((s) => { const Icon = ICONS[s.slug] ?? Code2; return (
                <div key={s.id} className="group rounded-3xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-accent hover:shadow-glow">
                  <div className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground transition group-hover:bg-accent group-hover:text-accent-foreground"><Icon className="size-6" /></div>
                  <h3 className="mt-5 font-display text-xl font-semibold">{s.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
                </div>); })}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <SectionTitle eyebrow="Team" title="Meet the minds behind CIA" />
        {!team ? <Loading /> : (
          <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">{featured.map((m) => <TeamCard key={m.id} m={m} />)}</div>
        )}
        <div className="mt-10 text-center"><Button asChild variant="outline" className="rounded-full"><Link to="/team">See the full team</Link></Button></div>
      </section>

      <section className="bg-ink py-20 text-ink-foreground">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold md:text-5xl">Moments from the club</h2>
            <Button asChild variant="outline" className="rounded-full border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10"><Link to="/gallery">Open gallery</Link></Button>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {(gallery ?? []).slice(0, 3).map((g) => g.src && (
              <div key={g.id}>{g.media_type === "video" ? <video src={g.src} muted loop playsInline autoPlay preload="metadata" aria-label={g.title} className="aspect-[4/3] w-full rounded-3xl object-cover transition hover:opacity-90" /> : <img src={g.src} alt={g.title} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover transition hover:opacity-90" />}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-hero px-8 py-16 text-center text-ink-foreground">
          <h2 className="font-display text-3xl font-bold md:text-5xl">{h["joinTitle"]}</h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-foreground/75">{h["joinText"]}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/register">Create account</Link></Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-ink-foreground/30 bg-transparent text-ink-foreground hover:bg-ink-foreground/10"><Link to="/join">Apply now</Link></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-bold">Get in touch</h2>
          <p className="mt-3 text-muted-foreground">{c["location"]}</p>
          <p className="mt-1 font-medium">{[c["email"], c["phone"]].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="flex items-center gap-4 md:justify-end">
          <Socials contact={c} className="text-primary" />
          <Button asChild className="rounded-full"><Link to="/contact">Contact us</Link></Button>
        </div>
      </section>
    </>
  );
}
