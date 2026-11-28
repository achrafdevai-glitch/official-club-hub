import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { specialtiesQuery } from "@/lib/queries";
import { useAuth } from "@/hooks/use-auth";
import { PageHero, Loading, StatusBadge } from "@/components/site/ui";
import { FileField, checkImage, checkPdf, ext } from "@/components/site/FileField";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";

export const MAX_SPECIALTIES = 3;
export function toggleSpecialty(list: string[], slug: string): string[] {
  if (list.includes(slug)) return list.filter((s) => s !== slug);
  if (list.length >= MAX_SPECIALTIES) return list;
  return [...list, slug];
}

export const Route = createFileRoute("/join")({
  head: () => pageHead("Join Us", "Apply for membership in the CIA club and choose up to three specialties."),
  component: Join,
});

function Join() {
  const { user, loading } = useAuth();
  return (
    <>
      <PageHero eyebrow="Join us" title="Become a member" sub="Submit your membership application. Choose up to three specialties." />
      <div className="mx-auto max-w-3xl px-4 py-16">
        {loading ? <Loading /> : !user ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center">
            <h2 className="font-display text-2xl font-bold">You need an account to apply</h2>
            <p className="mt-2 text-muted-foreground">Create your account first — it only takes a minute — then come back to submit your application.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button asChild className="rounded-full"><Link to="/register">Create account</Link></Button>
              <Button asChild variant="outline" className="rounded-full"><Link to="/auth">Log in</Link></Button>
            </div>
          </div>
        ) : <ApplicationForm userId={user.id} />}
      </div>
    </>
  );
}

function ApplicationForm({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const { data: specs } = useQuery(specialtiesQuery);
  const existing = useQuery({
    queryKey: ["my-application", userId],
    queryFn: async () => (await supabase.from("applications").select("*").eq("user_id", userId).maybeSingle()).data,
  });
  const [cert, setCert] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [busy, setBusy] = useState(false);

  if (existing.isLoading || !specs) return <Loading />;
  const app = existing.data;
  if (app && app.status !== "rejected")
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center">
        <h2 className="font-display text-2xl font-bold">You already have an application</h2>
        <div className="mt-4"><StatusBadge status={app.status} /></div>
        <Button asChild className="mt-6 rounded-full"><Link to="/dashboard">View in my account</Link></Button>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = checkPdf(cert, "Enrollment certificate") ?? checkImage(photo, "Profile picture")
      ?? (chosen.length === 0 ? "Select at least one specialty." : null)
      ?? (experience.trim().length < 20 ? "Please describe your experience (at least 20 characters)." : experience.length > 3000 ? "Experience must be under 3000 characters." : null);
    if (err) { toast.error(err); return; }
    setBusy(true);
    try {
      const stamp = Date.now();
      const certPath = `${userId}/certificate-${stamp}.pdf`;
      const photoPath = `${userId}/application-photo-${stamp}.${ext(photo!)}`;
      const u1 = await supabase.storage.from("documents").upload(certPath, cert!, { contentType: "application/pdf" });
      if (u1.error) throw u1.error;
      const u2 = await supabase.storage.from("documents").upload(photoPath, photo!, { contentType: photo!.type });
      if (u2.error) throw u2.error;
      if (app) await supabase.from("applications").delete().eq("id", app.id);
      const { error } = await supabase.from("applications").insert({ user_id: userId, certificate_path: certPath, photo_path: photoPath, specialties: chosen, experience: experience.trim() });
      if (error) throw error;
      toast.success("Application submitted! You can follow its status from your account.");
      qc.invalidateQueries({ queryKey: ["my-application", userId] });
    } catch {
      toast.error("Could not submit your application. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-6 rounded-3xl border border-border bg-card p-6 md:p-8">
      {app?.status === "rejected" && <p className="rounded-xl bg-muted p-3 text-sm">Your previous application was rejected. You may submit a new one.</p>}
      <FileField id="cert" label="Enrollment certificate (PDF only)" accept="application/pdf" file={cert} onChange={setCert} hint="Upload a PDF, max 5 MB" />
      <fieldset>
        <legend className="text-sm font-medium">Club specialties <span className="text-muted-foreground">({chosen.length}/{MAX_SPECIALTIES} selected)</span></legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {specs.map((s) => {
            const on = chosen.includes(s.slug);
            const disabled = !on && chosen.length >= MAX_SPECIALTIES;
            return (
              <button type="button" key={s.id} aria-pressed={on} disabled={disabled} onClick={() => setChosen(toggleSpecialty(chosen, s.slug))}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${on ? "border-accent bg-accent/15" : "border-border hover:border-accent"} disabled:opacity-40`}>{s.name}</button>
            );
          })}
        </div>
      </fieldset>
      <div className="space-y-2"><Label htmlFor="exp">Experience</Label>
        <Textarea id="exp" rows={6} maxLength={3000} placeholder="Describe your previous experience, skills and projects..." value={experience} onChange={(e) => setExperience(e.target.value)} /></div>
      <FileField id="photo" label="Profile picture" accept="image/jpeg,image/png,image/webp" file={photo} onChange={setPhoto} hint="JPG, PNG or WebP, max 5 MB" />
      <Button type="submit" disabled={busy} size="lg" className="w-full rounded-full">{busy ? "Submitting..." : "Submit application"}</Button>
    </form>
  );
}
