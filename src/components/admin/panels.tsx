import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Pencil, ExternalLink, Mail, MailOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORY_LABELS, GALLERY_CATEGORIES, specialtiesQuery, teamQuery, galleryQuery, contentQuery, signedDoc, type TeamCategory } from "@/lib/queries";
import { Loading, Empty, StatusBadge } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { checkImage, ext } from "@/components/site/FileField";

const sel = "h-9 rounded-md border border-input bg-transparent px-3 text-sm";
const card = "rounded-3xl border border-border bg-card p-5";

async function openDoc(path: string | null) {
  const url = await signedDoc(path);
  if (!url) { toast.error("File not available."); return; }
  window.open(url, "_blank", "noopener");
}

export function Overview() {
  const { data } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const c = async (q: any) => (await q).count ?? 0;
      const [users, apps, pending, accepted, rejected, team] = await Promise.all([
        c(supabase.from("profiles").select("*", { count: "exact", head: true })),
        c(supabase.from("applications").select("*", { count: "exact", head: true })),
        c(supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "pending")),
        c(supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "accepted")),
        c(supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "rejected")),
        c(supabase.from("team_members").select("*", { count: "exact", head: true })),
      ]);
      return { "Registered users": users, "Applications": apps, "Pending": pending, "Accepted": accepted, "Rejected": rejected, "Team members": team };
    },
  });
  if (!data) return <Loading />;
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{Object.entries(data).map(([k, v]) => (
    <div key={k} className={card}><div className="text-sm text-muted-foreground">{k}</div><div className="font-display text-4xl font-bold text-primary">{v}</div></div>
  ))}</div>;
}

export function Applications() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const { data: specs } = useQuery(specialtiesQuery);
  const { data } = useQuery({
    queryKey: ["admin-apps"],
    queryFn: async () => {
      const { data: apps } = await supabase.from("applications").select("*").order("created_at", { ascending: false });
      const ids = (apps ?? []).map((a) => a.user_id);
      const { data: profs } = ids.length ? await supabase.from("profiles").select("id,first_name,last_name,email").in("id", ids) : { data: [] };
      return (apps ?? []).map((a) => ({ ...a, profile: profs?.find((p) => p.id === a.user_id) }));
    },
  });
  if (!data) return <Loading />;
  const list = data.filter((a) => status === "all" || a.status === status);
  const cur = data.find((a) => a.id === open);
  return (
    <div className="space-y-4">
      <select aria-label="Filter by status" className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="all">All statuses</option><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option>
      </select>
      {list.length === 0 ? <Empty>No applications.</Empty> : list.map((a) => (
        <div key={a.id} className={`${card} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3`}>
          <div className="min-w-0"><p className="truncate font-semibold">{a.profile?.first_name} {a.profile?.last_name}</p><p className="truncate text-sm text-muted-foreground">{a.profile?.email} · {new Date(a.created_at).toLocaleDateString()}</p></div>
          <div className="flex items-center gap-2"><StatusBadge status={a.status} /><Button size="sm" variant="outline" onClick={() => setOpen(a.id)}>Review</Button></div>
        </div>
      ))}
      <Dialog open={!!cur} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {cur && <ReviewApp app={cur} specs={specs ?? []} onDone={() => { qc.invalidateQueries({ queryKey: ["admin-apps"] }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); }} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReviewApp({ app, specs, onDone }: { app: any; specs: { slug: string; name: string }[]; onDone: () => void }) {
  const qc = useQueryClient();
  const [photo, setPhoto] = useState<string | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => { signedDoc(app.photo_path).then(setPhoto); }, [app.photo_path]);
  const notes = useQuery({ queryKey: ["notes", app.id], queryFn: async () => (await supabase.from("application_notes").select("*").eq("application_id", app.id).order("created_at")).data ?? [] });
  const setStatus = async (status: "accepted" | "rejected" | "pending") => {
    const { error } = await supabase.from("applications").update({ status }).eq("id", app.id);
    if (error) { toast.error("Could not update the status."); return; }
    toast.success(`Application marked ${status}. The applicant has been notified.`);
    onDone();
  };
  const addNote = async () => {
    if (!note.trim()) return;
    const { error } = await supabase.from("application_notes").insert({ application_id: app.id, note: note.trim().slice(0, 2000) });
    if (error) { toast.error("Could not save the note."); return; }
    setNote(""); qc.invalidateQueries({ queryKey: ["notes", app.id] });
  };
  return (
    <>
      <DialogHeader><DialogTitle>{app.profile?.first_name} {app.profile?.last_name}</DialogTitle></DialogHeader>
      <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
        {photo ? <img src={photo} alt="Applicant" className="aspect-square w-full rounded-2xl object-cover" /> : <div className="aspect-square rounded-2xl bg-muted" />}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2"><StatusBadge status={app.status} /><span className="text-muted-foreground">{app.profile?.email}</span></div>
          <div className="flex flex-wrap gap-2">{app.specialties.map((s: string) => <span key={s} className="rounded-full bg-muted px-3 py-1">{specs.find((x) => x.slug === s)?.name ?? s}</span>)}</div>
          <Button size="sm" variant="outline" onClick={() => openDoc(app.certificate_path)}><ExternalLink /> Enrollment certificate</Button>
        </div>
      </div>
      <div><Label>Experience</Label><p className="mt-1 whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-sm">{app.experience}</p></div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setStatus("accepted")} className="bg-success text-primary-foreground hover:bg-success/90">Accept</Button>
        <Button variant="destructive" onClick={() => setStatus("rejected")}>Reject</Button>
        <Button variant="outline" onClick={() => setStatus("pending")}>Set pending</Button>
      </div>
      <div>
        <Label>Internal review notes (admins only)</Label>
        <div className="mt-2 space-y-2">{(notes.data ?? []).map((n) => <p key={n.id} className="rounded-xl bg-muted/50 p-2 text-sm">{n.note} <span className="text-xs text-muted-foreground">— {new Date(n.created_at).toLocaleString()}</span></p>)}</div>
        <div className="mt-2 flex gap-2"><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note..." /><Button onClick={addNote}>Add</Button></div>
      </div>
    </>
  );
}

export function Users() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [year, setYear] = useState("all");
  const [open, setOpen] = useState<any>(null);
  const { data } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const [{ data: p }, { data: r }] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("user_roles").select("user_id,role").eq("role", "admin"),
      ]);
      const admins = new Set((r ?? []).map((x) => x.user_id));
      return (p ?? []).map((x) => ({ ...x, isAdmin: admins.has(x.id) }));
    },
  });
  if (!data) return <Loading />;
  const years = Array.from(new Set(data.map((u) => u.academic_year).filter(Boolean))) as string[];
  const list = data.filter((u) => (year === "all" || u.academic_year === year) && `${u.first_name} ${u.last_name} ${u.email} ${u.major}`.toLowerCase().includes(q.toLowerCase()));
  const toggleAdmin = async (u: any) => {
    const { error } = u.isAdmin
      ? await supabase.from("user_roles").delete().eq("user_id", u.id).eq("role", "admin")
      : await supabase.from("user_roles").insert({ user_id: u.id, role: "admin" });
    if (error) { toast.error("Could not change the role."); return; }
    toast.success(u.isAdmin ? "Admin role removed." : "Admin role granted.");
    qc.invalidateQueries({ queryKey: ["admin-users"] });
    setOpen(null);
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><Input className="max-w-xs" placeholder="Search name, email, major..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Filter by year" className={sel} value={year} onChange={(e) => setYear(e.target.value)}><option value="all">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
      {list.length === 0 ? <Empty>No users found.</Empty> : (
        <div className="overflow-x-auto rounded-3xl border border-border bg-card">
          <table className="w-full text-sm"><thead className="bg-muted/50 text-left"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Major</th><th className="p-3">Year</th><th className="p-3">Role</th><th /></tr></thead>
            <tbody>{list.map((u) => (
              <tr key={u.id} className="border-t border-border"><td className="p-3 font-medium">{u.first_name} {u.last_name}</td><td className="p-3">{u.email}</td><td className="p-3">{u.major}</td><td className="p-3">{u.academic_year}</td><td className="p-3">{u.isAdmin ? "Admin" : "User"}</td>
                <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => setOpen(u)}>View</Button></td></tr>
            ))}</tbody></table>
        </div>
      )}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent>
          {open && (<>
            <DialogHeader><DialogTitle>{open.first_name} {open.last_name}</DialogTitle></DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {[["Email", open.email], ["Date of birth", open.date_of_birth], ["Major", open.major], ["Academic year", open.academic_year], ["Interests", open.interests], ["Bio", open.bio]].map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd>{v ?? "—"}</dd></div>)}
            </dl>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" disabled={!open.id_front_path} onClick={() => openDoc(open.id_front_path)}>Student card (front)</Button>
              <Button size="sm" variant="outline" disabled={!open.id_back_path} onClick={() => openDoc(open.id_back_path)}>Student card (back)</Button>
              <Button size="sm" variant={open.isAdmin ? "destructive" : "default"} onClick={() => toggleAdmin(open)}>{open.isAdmin ? "Remove admin role" : "Make admin"}</Button>
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}

async function uploadMedia(file: File, folder: string) {
  const err = checkImage(file, "Image");
  if (err) throw new Error(err);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext(file)}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

const emptyMember = { id: "", full_name: "", position: "", category: "members" as TeamCategory, specialty_id: "", bio: "", photo_url: "", featured: false, sort: 0 };
export function TeamAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery(teamQuery);
  const { data: specs } = useQuery(specialtiesQuery);
  const [edit, setEdit] = useState<typeof emptyMember | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [filterSpec, setFilterSpec] = useState("all");
  if (!data) return <Loading />;
  const save = async () => {
    if (!edit) return;
    if (!edit.full_name.trim()) { toast.error("Full name is required."); return; }
    setBusy(true);
    try {
      let photo_url = edit.photo_url || null;
      if (file) photo_url = await uploadMedia(file, "team");
      const row = { full_name: edit.full_name.trim(), position: edit.position.trim(), category: edit.category, specialty_id: edit.specialty_id || null, bio: edit.bio.trim(), photo_url, featured: edit.featured, sort: Number(edit.sort) || 0 };
      const { error } = edit.id ? await supabase.from("team_members").update(row).eq("id", edit.id) : await supabase.from("team_members").insert(row);
      if (error) throw error;
      toast.success("Team member saved."); setEdit(null); setFile(null);
      qc.invalidateQueries({ queryKey: ["team"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save."); } finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this team member?")) return;
    const { error } = await supabase.from("team_members").delete().eq("id", id);
    if (error) { toast.error("Could not delete."); return; } toast.success("Deleted."); qc.invalidateQueries({ queryKey: ["team"] });
  };
  const list = data.filter((m) => filterSpec === "all" || m.specialty_id === filterSpec);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><Button onClick={() => setEdit({ ...emptyMember })}>Add team member</Button>
        <select aria-label="Filter by specialty" className={sel} value={filterSpec} onChange={(e) => setFilterSpec(e.target.value)}><option value="all">All specialties</option>{specs?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      {list.length === 0 ? <Empty>No team members.</Empty> : <div className="grid gap-3 md:grid-cols-2">{list.map((m) => (
        <div key={m.id} className={`${card} grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3`}>
          {m.photo ? <img src={m.photo} alt="" className="size-14 rounded-xl object-cover" /> : <div className="size-14 rounded-xl bg-muted" />}
          <div className="min-w-0"><p className="truncate font-semibold">{m.full_name}</p><p className="truncate text-xs text-muted-foreground">{m.position} · {CATEGORY_LABELS[m.category as TeamCategory]} · {m.specialties?.name ?? "No specialty"}</p></div>
          <div className="flex gap-1"><Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setEdit({ id: m.id, full_name: m.full_name, position: m.position, category: m.category as TeamCategory, specialty_id: m.specialty_id ?? "", bio: m.bio, photo_url: m.photo_url ?? "", featured: m.featured, sort: m.sort })}><Pencil /></Button>
            <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => remove(m.id)}><Trash2 /></Button></div>
        </div>))}</div>}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {edit && (<>
            <DialogHeader><DialogTitle>{edit.id ? "Edit team member" : "Add team member"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1"><Label htmlFor="tm-name">Full name</Label><Input id="tm-name" value={edit.full_name} onChange={(e) => setEdit({ ...edit, full_name: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="tm-pos">Position / role</Label><Input id="tm-pos" value={edit.position} onChange={(e) => setEdit({ ...edit, position: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label htmlFor="tm-cat">Category</Label><select id="tm-cat" className={`${sel} w-full`} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as TeamCategory })}>{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="space-y-1"><Label htmlFor="tm-spec">Specialty</Label><select id="tm-spec" className={`${sel} w-full`} value={edit.specialty_id} onChange={(e) => setEdit({ ...edit, specialty_id: e.target.value })}><option value="">None</option>{specs?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              </div>
              <div className="space-y-1"><Label htmlFor="tm-bio">Short biography</Label><Textarea id="tm-bio" value={edit.bio} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="tm-photo">Profile picture</Label><Input id="tm-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.featured} onChange={(e) => setEdit({ ...edit, featured: e.target.checked })} /> Show on homepage</label>
                <label className="flex items-center gap-2 text-sm">Order <Input type="number" className="w-20" value={edit.sort} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} /></label>
              </div>
              <Button onClick={save} disabled={busy} className="w-full">{busy ? "Saving..." : "Save"}</Button>
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function GalleryAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery(galleryQuery);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Events");
  const [busy, setBusy] = useState(false);
  if (!data) return <Loading />;
  const add = async () => {
    if (!file) { toast.error("Choose an image."); return; }
    setBusy(true);
    try {
      const path = await uploadMedia(file, "gallery");
      const { error } = await supabase.from("gallery_images").insert({ title: title.trim().slice(0, 150), category, image_url: path });
      if (error) throw error;
      toast.success("Image uploaded."); setFile(null); setTitle("");
      qc.invalidateQueries({ queryKey: ["gallery"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed."); } finally { setBusy(false); }
  };
  const update = async (id: string, patch: { title?: string; category?: string }) => {
    const { error } = await supabase.from("gallery_images").update(patch).eq("id", id);
    if (error) toast.error("Could not update."); else { toast.success("Updated."); qc.invalidateQueries({ queryKey: ["gallery"] }); }
  };
  const remove = async (g: { id: string; image_url: string }) => {
    if (!confirm("Delete this image?")) return;
    const { error } = await supabase.from("gallery_images").delete().eq("id", g.id);
    if (error) { toast.error("Could not delete."); return; }
    if (!g.image_url.startsWith("/") && !g.image_url.startsWith("http")) await supabase.storage.from("media").remove([g.image_url]);
    toast.success("Deleted."); qc.invalidateQueries({ queryKey: ["gallery"] });
  };
  return (
    <div className="space-y-6">
      <div className={`${card} grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end`}>
        <div className="space-y-1"><Label htmlFor="g-file">Image</Label><Input id="g-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        <div className="space-y-1"><Label htmlFor="g-title">Title</Label><Input id="g-title" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <select aria-label="Album" className={sel} value={category} onChange={(e) => setCategory(e.target.value)}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <Button onClick={add} disabled={busy}>{busy ? "Uploading..." : "Upload"}</Button>
      </div>
      {data.length === 0 ? <Empty>No images yet.</Empty> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map((g) => (
        <div key={g.id} className={card}>
          {g.src && (g.media_type === "video" ? <video src={g.src} muted playsInline preload="metadata" className="aspect-[4/3] w-full rounded-2xl object-cover" /> : <img src={g.src} alt={g.title} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />)}
          <Input className="mt-3" defaultValue={g.title} onBlur={(e) => e.target.value !== g.title && update(g.id, { title: e.target.value.slice(0, 150) })} aria-label="Title" />
          <div className="mt-2 flex gap-2"><select aria-label="Album" className={`${sel} flex-1`} defaultValue={g.category} onChange={(e) => update(g.id, { category: e.target.value })}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => remove(g)}><Trash2 /></Button></div>
        </div>))}</div>}
    </div>
  );
}

const LABELS: Record<string, string> = { home: "Homepage", about: "About page", stats: "Statistics", achievements: "Achievements", contact: "Contact info & social links" };
function toText(v: unknown): string {
  if (Array.isArray(v)) return v.map((x) => (typeof x === "object" && x ? Object.values(x).join(" | ") : String(x))).join("\n");
  return String(v ?? "");
}
function fromText(orig: unknown, text: string): unknown {
  if (!Array.isArray(orig)) return text;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const sample = orig[0];
  if (sample && typeof sample === "object") {
    const keys = Object.keys(sample);
    return lines.map((l) => { const parts = l.split("|").map((p) => p.trim()); return Object.fromEntries(keys.map((k, i) => [k, parts[i] ?? ""])); });
  }
  return lines;
}
export function ContentAdmin() {
  const { data } = useQuery(contentQuery);
  if (!data) return <Loading />;
  return <div className="grid gap-6 lg:grid-cols-2">{Object.keys(LABELS).map((k) => data[k] && <ContentBlock key={k} k={k} value={data[k]!} />)}</div>;
}
function ContentBlock({ k, value }: { k: string; value: Record<string, any> }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(value).map(([f, v]) => [f, toText(v)])));
  const save = async () => {
    const next = Object.fromEntries(Object.entries(draft).map(([f, t]) => [f, fromText(value[f], t)]));
    const { error } = await supabase.from("site_content").update({ value: next as never, updated_at: new Date().toISOString() }).eq("key", k);
    if (error) { toast.error("Could not save."); return; } toast.success(`${LABELS[k]} saved.`); qc.invalidateQueries({ queryKey: ["site_content"] });
  };
  return (
    <div className={card}>
      <h3 className="font-display text-lg font-semibold">{LABELS[k]}</h3>
      <div className="mt-3 space-y-3">{Object.entries(draft).map(([f, t]) => {
        const isList = Array.isArray(value[f]); const objKeys = isList && value[f][0] && typeof value[f][0] === "object" ? Object.keys(value[f][0]).join(" | ") : null;
        return (
          <div key={f} className="space-y-1"><Label htmlFor={`${k}-${f}`} className="capitalize">{f.replace(/([A-Z])/g, " $1")}{isList && <span className="ml-1 text-xs font-normal text-muted-foreground">(one per line{objKeys ? `: ${objKeys}` : ""})</span>}</Label>
            {t.length > 60 || isList ? <Textarea id={`${k}-${f}`} rows={isList ? 4 : 3} value={t} onChange={(e) => setDraft({ ...draft, [f]: e.target.value })} /> : <Input id={`${k}-${f}`} value={t} onChange={(e) => setDraft({ ...draft, [f]: e.target.value })} />}
          </div>);
      })}</div>
      <Button className="mt-4" onClick={save}>Save</Button>
    </div>
  );
}

export function Messages() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-messages"], queryFn: async () => (await supabase.from("contact_messages").select("*").order("created_at", { ascending: false })).data ?? [] });
  if (!data) return <Loading />;
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-messages"] });
  const toggle = async (id: string, is_read: boolean) => { const { error } = await supabase.from("contact_messages").update({ is_read }).eq("id", id); if (error) toast.error("Could not update."); refresh(); };
  const remove = async (id: string) => { if (!confirm("Delete this message?")) return; const { error } = await supabase.from("contact_messages").delete().eq("id", id); if (error) { toast.error("Could not delete."); return; } toast.success("Message deleted."); refresh(); };
  return data.length === 0 ? <Empty>No messages yet.</Empty> : (
    <div className="space-y-3">{data.map((m) => (
      <div key={m.id} className={`${card} ${m.is_read ? "opacity-70" : "ring-1 ring-accent/50"}`}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <div className="min-w-0"><p className="truncate font-semibold">{m.subject || "(no subject)"}</p><p className="truncate text-sm text-muted-foreground">{m.name} · {m.email} · {new Date(m.created_at).toLocaleString()}</p></div>
          <div className="flex gap-1"><Button size="icon" variant="ghost" aria-label={m.is_read ? "Mark as unread" : "Mark as read"} onClick={() => toggle(m.id, !m.is_read)}>{m.is_read ? <Mail /> : <MailOpen />}</Button>
            <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => remove(m.id)}><Trash2 /></Button></div>
        </div>
        <p className="mt-3 whitespace-pre-wrap text-sm">{m.message}</p>
      </div>))}</div>
  );
}
