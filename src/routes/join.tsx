import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useFrontend, updateFrontend, localSpecialties } from "@/lib/frontend-store";
import { PageHero, StatusBadge } from "@/components/site/ui";
import { FileField, checkImage, checkPdf } from "@/components/site/FileField";
import { AttachmentPreview } from "@/components/site/DocumentSettings";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";
export const MAX_SPECIALTIES = 3;
export function toggleSpecialty(list: string[], slug: string): string[] { if (list.includes(slug)) return list.filter((s) => s !== slug); if (list.length >= MAX_SPECIALTIES) return list; return [...list, slug]; }
export const Route = createFileRoute("/join")({ head: () => pageHead("Join Us", "Prepare your CIA club membership application and choose up to three specialties."), component: Join });
function Join() {
  const { signedIn, application } = useFrontend();
  const [cert, setCert] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const submit = (e: React.FormEvent) => { e.preventDefault(); const error = checkPdf(cert, "Enrollment certificate") ?? checkImage(photo, "Profile picture") ?? (!chosen.length ? "Select at least one specialty." : null) ?? (experience.trim().length < 20 ? "Please describe your experience (at least 20 characters)." : null); if (error) { toast.error(error); return; } if (!cert || !photo) return; updateFrontend({ application: { certificate: cert, photo, specialties: chosen, experience: experience.trim(), status: "pending" } }); toast.success("Application saved for this session. No files were uploaded."); };
  return <><PageHero eyebrow="Join us" title="Become a member" sub="Choose up to three specialties." /><div className="mx-auto w-full max-w-3xl px-4 py-10">
    {!signedIn ? <div className="glass-panel space-y-5 rounded-lg p-5 text-center"><h2 className="font-display text-2xl font-bold">Create your student profile first</h2><div className="flex flex-wrap justify-center gap-3"><Button asChild><Link to="/register">Create account</Link></Button><Button asChild variant="outline"><Link to="/auth">Log in</Link></Button></div></div> : application && application.status !== "rejected" ? <div className="glass-panel space-y-5 rounded-lg p-6 text-center"><h2 className="font-display text-2xl font-bold">Your application</h2><StatusBadge status={application.status} /><div><Button asChild><Link to="/dashboard">View settings and documents</Link></Button></div></div> : <form onSubmit={submit} className="glass-panel space-y-6 rounded-lg p-4 sm:p-8">
      <p className="text-xs text-muted-foreground">Frontend only · Temporary application · No files uploaded</p>
      <FileField id="cert" label="Enrollment certificate (PDF only)" accept="application/pdf" file={cert} onChange={setCert} hint="PDF · max 5 MB" />{cert && <AttachmentPreview file={cert} label="Certificate preview" />}
      <fieldset><legend className="text-sm font-medium">Club specialties ({chosen.length}/3 selected)</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{localSpecialties.map((s) => <Label key={s.id} htmlFor={`specialty-${s.id}`} className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card/50 p-4"><Checkbox id={`specialty-${s.id}`} className="shrink-0" checked={chosen.includes(s.slug)} disabled={!chosen.includes(s.slug) && chosen.length >= MAX_SPECIALTIES} onCheckedChange={() => setChosen(toggleSpecialty(chosen, s.slug))} /><span className="min-w-0 break-words leading-relaxed">{s.name}</span></Label>)}</div></fieldset>
      <div className="space-y-2"><Label htmlFor="exp">Experience</Label><Textarea id="exp" rows={5} maxLength={3000} value={experience} onChange={(e) => setExperience(e.target.value)} /></div><FileField id="photo" label="Profile picture" accept="image/jpeg,image/png,image/webp" file={photo} onChange={setPhoto} hint="JPG, PNG or WebP · max 5 MB" />{photo && <AttachmentPreview file={photo} label="Profile picture preview" />}<Button type="submit" className="w-full">Submit application</Button>
    </form>}
  </div></>;
}
