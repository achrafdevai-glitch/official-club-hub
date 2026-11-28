import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Eye, Target, Check } from "lucide-react";
import { contentQuery } from "@/lib/queries";
import { PageHero, Loading } from "@/components/site/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About", "History, vision, mission and achievements of the CIA club at AI-HOUSE Tissemsilt University."),
  component: About,
});

function About() {
  const { data } = useQuery(contentQuery);
  const a = data?.["about"] ?? {};
  const ach: { year: string; title: string }[] = data?.["achievements"]?.["items"] ?? [];
  const stats: { label: string; value: string }[] = data?.["stats"]?.["items"] ?? [];
  return (
    <>
      <PageHero eyebrow="About us" title="Students building the future, together" sub={a["intro"]} />
      {!data ? <Loading /> : (
        <div className="mx-auto max-w-7xl space-y-20 px-4 py-20">
          <section className="grid gap-10 md:grid-cols-2">
            <div><h2 className="font-display text-3xl font-bold">Our history</h2><p className="mt-4 text-muted-foreground">{a["history"]}</p></div>
            <div className="grid grid-cols-2 gap-4">{stats.map((s) => (
              <div key={s.label} className="rounded-3xl bg-muted p-6"><div className="font-display text-4xl font-bold text-accent">{s.value}</div><div className="text-sm text-muted-foreground">{s.label}</div></div>
            ))}</div>
          </section>
          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-primary p-8 text-primary-foreground"><Eye className="text-accent" /><h3 className="mt-4 font-display text-2xl font-bold">Vision</h3><p className="mt-2 opacity-80">{a["vision"]}</p></div>
            <div className="rounded-3xl border border-border bg-card p-8"><Target className="text-accent" /><h3 className="mt-4 font-display text-2xl font-bold">Mission</h3><p className="mt-2 text-muted-foreground">{a["mission"]}</p></div>
          </section>
          <section className="grid gap-10 md:grid-cols-2">
            <div><h2 className="font-display text-3xl font-bold">Goals</h2>
              <ul className="mt-4 space-y-3">{(a["goals"] ?? []).map((g: string) => <li key={g} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-accent" />{g}</li>)}</ul></div>
            <div><h2 className="font-display text-3xl font-bold">Values</h2>
              <div className="mt-4 flex flex-wrap gap-2">{(a["values"] ?? []).map((v: string) => <span key={v} className="rounded-full border border-accent px-4 py-2 text-sm font-medium">{v}</span>)}</div></div>
          </section>
          <section><h2 className="font-display text-3xl font-bold">Achievements</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">{ach.map((x, i) => (
              <div key={i} className="rounded-3xl border border-border bg-card p-6"><Trophy className="text-accent" /><div className="mt-3 text-sm font-semibold text-muted-foreground">{x.year}</div><div className="font-display text-lg font-semibold">{x.title}</div></div>
            ))}</div>
          </section>
        </div>
      )}
    </>
  );
}
