export type Member = { id: string; full_name: string; position: string; bio: string; photo: string | null; specialties: { name: string } | null };
export function TeamCard({ m }: { m: Member }) {
  return (
    <article className="group text-center">
      <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-muted">
        {m.photo && <img src={m.photo} alt={m.full_name} loading="lazy" className={m.photo.endsWith("/logo.png") ? "size-full bg-card object-contain p-6" : "size-full object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"} />}
        {m.bio && <div className="absolute inset-x-3 bottom-3 translate-y-4 rounded-2xl bg-ink/85 p-3 text-left text-xs text-ink-foreground opacity-0 backdrop-blur transition group-hover:translate-y-0 group-hover:opacity-100">{m.bio}</div>}
      </div>
      {m.full_name && <h3 className="mt-4 font-display text-lg font-semibold">{m.full_name}</h3>}
      <p className="text-sm text-muted-foreground">{m.position}</p>
      {m.specialties && <p className="mt-1 text-xs font-medium text-accent">{m.specialties.name}</p>}
    </article>
  );
}
