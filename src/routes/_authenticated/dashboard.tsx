import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useFrontend, updateFrontend, localSpecialties } from "@/lib/frontend-store";
import { DocumentSettings } from "@/components/site/DocumentSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/site/ui";
import { useSignOut } from "@/components/site/Header";
import { YEARS } from "@/lib/registration";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/_authenticated/dashboard")({ head: () => ({ meta: [...pageHead("Account settings", "Your CIA club profile, documents and membership application.").meta, { name: "robots", content: "noindex" }] }), component: Dashboard });
function Dashboard() {
  const { profile, application } = useFrontend();
  const [form, setForm] = useState(profile);
  const signOut = useSignOut();
  useEffect(() => { setForm(profile); }, [profile]);
  return <div className="mx-auto w-full max-w-5xl px-4 py-10">
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><div className="min-w-0"><p className="text-sm text-muted-foreground">My account</p><h1 className="break-words font-display text-3xl font-bold">Settings</h1></div><Button variant="outline" onClick={signOut}>Log out</Button></header>
    <p className="mt-3 text-xs text-muted-foreground">Frontend only · Details and files reset on refresh</p>
    <Tabs defaultValue="documents" className="mt-7">
      <TabsList className="h-auto w-full flex-wrap justify-start gap-1"><TabsTrigger value="profile">Profile</TabsTrigger><TabsTrigger value="documents">Documents</TabsTrigger><TabsTrigger value="application">Application</TabsTrigger></TabsList>
      <TabsContent value="documents" className="glass-panel mt-6 rounded-lg p-4 sm:p-6"><DocumentSettings /></TabsContent>
      <TabsContent value="profile" className="mt-6"><form className="glass-panel space-y-5 rounded-lg p-4 sm:p-6" onSubmit={(e) => { e.preventDefault(); if (!form.first_name.trim() || !form.last_name.trim()) { toast.error("First and last name are required."); return; } updateFrontend({ profile: form }); toast.success("Profile updated for this session."); }}>
        <h2 className="font-display text-xl font-semibold">Personal information</h2><div className="grid gap-4 sm:grid-cols-2">{([['first_name','First name'],['last_name','Last name'],['date_of_birth','Date of birth'],['major','University major'],['email','Email'],['interests','Interests']] as const).map(([key, label]) => <div className="min-w-0 space-y-2" key={key}><Label htmlFor={key}>{label}</Label><Input id={key} type={key === "date_of_birth" ? "date" : key === "email" ? "email" : "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>)}
        <div className="space-y-2"><Label htmlFor="year">Academic year</Label><select id="year" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3"><option value="">Select academic year</option>{YEARS.map((year) => <option key={year}>{year}</option>)}</select></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="bio">Short biography</Label><Textarea id="bio" value={form.bio} maxLength={600} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div></div><Button type="submit">Save changes</Button>
      </form></TabsContent>
      <TabsContent value="application" className="glass-panel mt-6 space-y-5 rounded-lg p-4 sm:p-6"><h2 className="font-display text-xl font-semibold">Membership application</h2>{application ? <><StatusBadge status={application.status} /><div className="flex flex-wrap gap-2">{application.specialties.map((slug) => <span key={slug} className="rounded-md bg-muted px-3 py-2 text-sm">{localSpecialties.find((s) => s.slug === slug)?.name ?? slug}</span>)}</div><p className="whitespace-pre-wrap break-words text-sm">{application.experience}</p>{application.status === "rejected" && <Button asChild><Link to="/join">Submit a new application</Link></Button>}</> : <><p className="text-muted-foreground">You haven't applied yet.</p><Button asChild><Link to="/join">Apply now</Link></Button></>}</TabsContent>
    </Tabs>
    <Button asChild variant="link" className="mt-5"><Link to="/admin">Admin dashboard</Link></Button>
  </div>;
}
