import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FileField, checkImage, ext } from "@/components/site/FileField";
import { pageHead } from "@/lib/head";

export const YEARS = ["1st year (L1)", "2nd year (L2)", "3rd year (L3)", "Master 1", "Master 2", "PhD"];

const schema = z.object({
  first_name: z.string().trim().min(1, "First name is required.").max(60),
  last_name: z.string().trim().min(1, "Last name is required.").max(60),
  date_of_birth: z.string().min(1, "Date of birth is required."),
  major: z.string().trim().min(1, "University major is required.").max(100),
  academic_year: z.string().min(1, "Academic year is required."),
  interests: z.string().trim().min(1, "Tell us your interests.").max(300),
  bio: z.string().trim().min(1, "Short biography is required.").max(600),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const Route = createFileRoute("/register")({
  head: () => pageHead("Create account", "Create your CIA club account."),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [f, setF] = useState({ first_name: "", last_name: "", date_of_birth: "", major: "", academic_year: "", interests: "", bio: "", email: "", password: "" });
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Please check the form."); return; }
    const fileErr = checkImage(front, "Student card (front)") ?? checkImage(back, "Student card (back)");
    if (fileErr) { toast.error(fileErr); return; }
    setBusy(true);
    const { email, password, ...meta } = r.data;
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: meta, emailRedirectTo: window.location.origin } });
    if (error || !data.user) { setBusy(false); { toast.error(error?.message ?? "Could not create the account."); return; } }
    if (!data.session) { setBusy(false); toast.success("Account created. Please log in."); { navigate({ to: "/auth" }); return; } }
    const uid = data.user.id;
    const fp = `${uid}/id-front.${ext(front!)}`;
    const bp = `${uid}/id-back.${ext(back!)}`;
    const a = await supabase.storage.from("documents").upload(fp, front!, { upsert: true, contentType: front!.type });
    const b = await supabase.storage.from("documents").upload(bp, back!, { upsert: true, contentType: back!.type });
    if (a.error || b.error) toast.error("Account created, but the student card upload failed. You can re-upload it from your account.");
    else await supabase.from("profiles").update({ id_front_path: fp, id_back_path: bp }).eq("id", uid);
    setBusy(false);
    toast.success("Welcome to CIA! Your account is ready.");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="bg-muted/40 px-4 py-16">
      <form onSubmit={submit} className="mx-auto max-w-2xl space-y-8 rounded-3xl border border-border bg-card p-6 md:p-10">
        <div><h1 className="font-display text-3xl font-bold">Create your account</h1><p className="mt-1 text-muted-foreground">Your account is active immediately. Already registered? <Link to="/auth" className="font-medium text-primary">Log in</Link></p></div>
        <Section title="Personal information">
          <F id="first_name" label="First name"><Input id="first_name" value={f.first_name} onChange={set("first_name")} /></F>
          <F id="last_name" label="Last name"><Input id="last_name" value={f.last_name} onChange={set("last_name")} /></F>
          <F id="dob" label="Date of birth"><Input id="dob" type="date" value={f.date_of_birth} onChange={set("date_of_birth")} /></F>
          <div />
          <FileField id="front" label="Student ID card — front" accept="image/jpeg,image/png,image/webp" file={front} onChange={setFront} hint="JPG, PNG or WebP, max 5 MB" />
          <FileField id="back" label="Student ID card — back" accept="image/jpeg,image/png,image/webp" file={back} onChange={setBack} hint="JPG, PNG or WebP, max 5 MB" />
        </Section>
        <Section title="Academic information">
          <F id="major" label="University major"><Input id="major" value={f.major} onChange={set("major")} /></F>
          <F id="year" label="Academic year">
            <select id="year" value={f.academic_year} onChange={set("academic_year")} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
              <option value="">Select...</option>{YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </F>
        </Section>
        <Section title="Interests & about you">
          <div className="md:col-span-2"><F id="interests" label="Interests / fields of interest"><Input id="interests" placeholder="e.g. AI, web development, drones" value={f.interests} onChange={set("interests")} /></F></div>
          <div className="md:col-span-2"><F id="bio" label="Short biography"><Textarea id="bio" rows={4} maxLength={600} value={f.bio} onChange={set("bio")} /></F></div>
        </Section>
        <Section title="Account">
          <F id="email" label="Email"><Input id="email" type="email" value={f.email} onChange={set("email")} /></F>
          <F id="password" label="Password"><Input id="password" type="password" value={f.password} onChange={set("password")} /></F>
        </Section>
        <Button type="submit" size="lg" disabled={busy} className="w-full rounded-full">{busy ? "Creating account..." : "Create account"}</Button>
      </form>
    </div>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset><legend className="mb-4 font-display text-lg font-semibold">{title}</legend><div className="grid gap-4 md:grid-cols-2">{children}</div></fieldset>;
}
function F({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}
