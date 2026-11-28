import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { teamQuery, CATEGORY_LABELS, type TeamCategory } from "@/lib/queries";
import { PageHero, Loading, Empty } from "@/components/site/ui";
import { TeamCard } from "@/components/site/TeamCard";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/team")({
  head: () => pageHead("Our Team", "Meet the Executive Board, Team Leaders and Members of the CIA club."),
  component: Team,
});

function Team() {
  const { data } = useQuery(teamQuery);
  return (
    <>
      <PageHero eyebrow="Our team" title="The people who make CIA happen" />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16">
        {!data ? <Loading /> : (Object.keys(CATEGORY_LABELS) as TeamCategory[]).map((cat) => {
          const list = data.filter((m) => m.category === cat);
          return (
            <section key={cat}>
              <h2 className="font-display text-2xl font-bold md:text-3xl">{CATEGORY_LABELS[cat]}</h2>
              <div className="mt-6">{list.length === 0 ? <Empty>No members in this category yet.</Empty> : (
                <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{list.map((m) => <TeamCard key={m.id} m={m} />)}</div>
              )}</div>
            </section>
          );
        })}
      </div>
    </>
  );
}
