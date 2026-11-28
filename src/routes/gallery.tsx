import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { galleryQuery, GALLERY_CATEGORIES } from "@/lib/queries";
import { PageHero, Loading, Empty } from "@/components/site/ui";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/gallery")({
  head: () => pageHead("Gallery", "Photos of CIA club events, workshops, activities and projects."),
  component: Gallery,
});

function Gallery() {
  const { data } = useQuery(galleryQuery);
  const [cat, setCat] = useState<string>("All");
  const [idx, setIdx] = useState<number | null>(null);
  const list = (data ?? []).filter((g) => cat === "All" || g.category === cat);
  const cur = idx !== null ? list[idx] : undefined;
  return (
    <>
      <PageHero eyebrow="Gallery" title="Our moments, captured" />
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-wrap gap-2">
          {["All", ...GALLERY_CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${cat === c ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-secondary"}`}>{c}</button>
          ))}
        </div>
        <div className="mt-8">
          {!data ? <Loading /> : list.length === 0 ? <Empty>No photos in this album yet.</Empty> : (
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {list.map((g, i) => g.src && (
                <button key={g.id} onClick={() => setIdx(i)} className="group relative mb-4 block w-full overflow-hidden rounded-3xl">
                  {g.media_type === "video" ? <video src={g.src} muted loop playsInline autoPlay preload="metadata" aria-label={g.title} className="w-full transition duration-500 group-hover:scale-105" /> : <img src={g.src} alt={g.title} loading="lazy" className="w-full transition duration-500 group-hover:scale-105" />}
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 p-4 text-left text-sm text-ink-foreground opacity-0 transition group-hover:opacity-100">{g.title} · {g.category}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {cur && idx !== null && (
        <div role="dialog" aria-label={cur.title} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4" onClick={() => setIdx(null)}>
          <button aria-label="Close" className="absolute right-4 top-4 text-ink-foreground"><X className="size-8" /></button>
          <button aria-label="Previous" className="absolute left-2 text-ink-foreground" onClick={(e) => { e.stopPropagation(); setIdx((idx - 1 + list.length) % list.length); }}><ChevronLeft className="size-10" /></button>
          <figure onClick={(e) => e.stopPropagation()} className="max-h-full max-w-5xl">
            {cur.media_type === "video" ? <video src={cur.src ?? ""} muted loop playsInline autoPlay controls className="max-h-[80vh] rounded-2xl" /> : <img src={cur.src ?? ""} alt={cur.title} className="max-h-[80vh] rounded-2xl object-contain" />}
            <figcaption className="mt-3 text-center text-ink-foreground">{cur.title} · {cur.category}</figcaption>
          </figure>
          <button aria-label="Next" className="absolute right-2 text-ink-foreground" onClick={(e) => { e.stopPropagation(); setIdx((idx + 1) % list.length); }}><ChevronRight className="size-10" /></button>
        </div>
      )}
    </>
  );
}
