import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { specialtiesQuery } from "@/lib/queries";
import { Loading, StatusBadge, Empty } from "@/components/site/ui";
import { useSignOut } from "@/components/site/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { YEARS } from "@/lib/registration";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [...pageHead("My account", "Your CIA club profile, membership application and notifications.").meta, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const signOut = useSignOut();
  const qc = useQueryClient();
  const uid = user?.id;
  const profile = useQuery({ queryKey: ["profile", uid], enabled: !!uid, queryFn: async () => (await supabase.from("profiles").select("*").eq("id", uid!).single()).data });
  const app = useQuery({ queryKey: ["my-application", uid], enabled: !!uid, queryFn: async () => (await supabase.from("applications").select("*").eq("user_id", uid!).maybeSingle()).data });
  const notes = useQuery({ queryKey: ["notifications", uid], enabled: !!uid, queryFn: async () => (await supabase.from("notifications").select("*").order("created_at", { ascending: false })).data ?? [] });
  const { data: specs } = useQuery(specialtiesQuery);
  const [form, setForm] = useState({ first_name: "", last_name: "", major: "", academic_year: "", interests: "", bio: "" });
  useEffect(() => { const p = profile.data; if (p) setForm({ first_name: p.first_name, last_name: p.last_name, major: p.major ?? "", academic_year: p.academic_year ?? "", interests: p.interests ?? "", bio: p.bio ?? "" }); }, [profile.data]);

  if (!uid || profile.isLoading) return <Loading />;
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name.trim() || !form.last_name.trim()) { toast.error("First and last name are required."); return; }
    const { error } = await supabase.from("profiles").update({ ...form, updated_at: new Date().toISOString() }).eq("id", uid);
    if (error) { toast.error("Could not save your profile."); return; }
    toast.success("Profile updated.");
    qc.invalidateQueries({ queryKey: ["profile", uid] });
  };
  const markRead = async () => { await supabase.from("notifications").update({ is_read: true }).eq("user_id", uid).eq("is_read", false); qc.invalidateQueries({ queryKey: ["notifications", uid] }); };
  const unread = (notes.data ?? []).filter((n) => !n.is_read).length;
  const a = app.data;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-muted-foreground">My account</p><h1 className="font-display text-3xl font-bold">Hello, {profile.data?.first_name || "member"} 👋</h1></div>
        <Button variant="outline" className="rounded-full" onClick={signOut}>Log out</Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-6">
            <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">Membership application</h2>{a && <StatusBadge status={a.status} />}</div>
            {app.isLoading ? <Loading /> : !a ? (
              <div className="mt-4"><p className="text-muted-foreground">You haven't applied yet.</p><Button asChild className="mt-4 rounded-full"><Link to="/join">Apply now</Link></Button></div>
            ) : (
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="text-muted-foreground">Submitted</dt><dd>{new Date(a.created_at).toLocaleString()}</dd></div>
                <div><dt className="text-muted-foreground">Specialties</dt><dd className="mt-1 flex flex-wrap gap-2">{a.specialties.map((s) => <span key={s} className="rounded-full bg-muted px-3 py-1">{specs?.find((x) => x.slug === s)?.name ?? s}</span>)}</dd></div>
                <div><dt className="text-muted-foreground">Experience</dt><dd className="whitespace-pre-wrap">{a.experience}</dd></div>
                {a.status === "rejected" && <Button asChild size="sm" className="rounded-full"><Link to="/join">Submit a new application</Link></Button>}
              </dl>
            )}
          </section>
          <form onSubmit={save} className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold">Profile</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="fn">First name</Label><Input id="fn" value={form.first_name} onChange={set("first_name")} /></div>
              <div className="space-y-2"><Label htmlFor="ln">Last name</Label><Input id="ln" value={form.last_name} onChange={set("last_name")} /></div>
              <div className="space-y-2"><Label htmlFor="mj">University major</Label><Input id="mj" value={form.major} onChange={set("major")} /></div>
              <div className="space-y-2"><Label htmlFor="yr">Academic year</Label>
                <select id="yr" value={form.academic_year} onChange={set("academic_year")} className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">{YEARS.map((y) => <option key={y}>{y}</option>)}</select></div>
              <div className="space-y-2 md:col-span-2"><Label htmlFor="in">Interests</Label><Input id="in" value={form.interests} onChange={set("interests")} /></div>
              <div className="space-y-2 md:col-span-2"><Label htmlFor="bi">Short biography</Label><Textarea id="bi" rows={3} maxLength={600} value={form.bio} onChange={set("bio")} /></div>
            </div>
            <Button type="submit" className="mt-4 rounded-full">Save changes</Button>
          </form>
        </div>
        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-6 text-sm">
            <h2 className="font-display text-xl font-semibold">Account</h2>
            <p className="mt-3"><span className="text-muted-foreground">Email:</span> {user?.email}</p>
            <p><span className="text-muted-foreground">Date of birth:</span> {profile.data?.date_of_birth ?? "—"}</p>
            <p><span className="text-muted-foreground">Student card:</span> {profile.data?.id_front_path ? "Uploaded" : "Missing"}</p>
            <p><span className="text-muted-foreground">Member since:</span> {profile.data && new Date(profile.data.created_at).toLocaleDateString()}</p>
          </section>
          <section className="rounded-3xl border border-border bg-card p-6">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-xl font-semibold"><Bell className="size-5" />Notifications {unread > 0 && <span className="rounded-full bg-accent px-2 text-xs">{unread}</span>}</h2>
              {unread > 0 && <button onClick={markRead} className="text-xs text-muted-foreground hover:text-primary">Mark all read</button>}</div>
            <div className="mt-4 space-y-3">{(notes.data ?? []).length === 0 ? <Empty>No notifications yet.</Empty> : notes.data!.map((n) => (
              <div key={n.id} className={`rounded-2xl p-3 text-sm ${n.is_read ? "bg-muted/50" : "bg-accent/10 ring-1 ring-accent/40"}`}><p className="font-semibold">{n.title}</p><p className="text-muted-foreground">{n.body}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p></div>
            ))}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
