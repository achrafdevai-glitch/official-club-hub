import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Plus,
  Mail,
  MailOpen,
  Save,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { checkImage } from "@/components/site/FileField";
import { useFrontend, updateFrontend } from "@/lib/frontend-store";
import { DocumentSettings } from "@/components/site/DocumentSettings";

const specialties = [
  "Software Development",
  "CS / Network",
  "3D Design / Digital Marketing",
  "Drones / Aerospace",
  "Media / Creative Design",
  "Events / Communication",
];
const categories = ["Executive Board", "Team Leaders", "Members"];
const selectClass = "h-9 max-w-full rounded-md border border-input bg-background px-3 text-sm";
type Status = "Pending" | "Accepted" | "Rejected";
type Member = {
  id: number;
  name: string;
  role: string;
  category: string;
  specialty: string;
  bio: string;
  photo: string;
};
const initialTeam: Member[] = [
  {
    id: 1,
    name: "Mehloul Achraf",
    role: "President",
    category: "Executive Board",
    specialty: specialties[0] ?? "",
    bio: "2nd place nationally in programming (2026). Full-stack developer, startup founder and freelancer with clients in 5+ countries.",
    photo: "/team/president.jpg",
  },
  {
    id: 2,
    name: "Kamar Mekouar",
    role: "Vice President & Head of Media",
    category: "Executive Board",
    specialty: specialties[4] ?? "",
    bio: "University activities coordinator and sports ambassador.",
    photo: "/team/vice-president.jpg",
  },
  {
    id: 3,
    name: "",
    role: "",
    category: "Team Leaders",
    specialty: "",
    bio: "",
    photo: "/logo.png",
  },
];
function Badge({ status }: { status: Status }) {
  return (
    <span
      className={`rounded-md px-2 py-1 text-xs font-semibold ${status === "Accepted" ? "bg-success/10 text-success" : status === "Rejected" ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-foreground"}`}
    >
      {status}
    </span>
  );
}
function Field({
  label,
  id,
  value,
  change,
  multiline = false,
}: {
  label: string;
  id: string;
  value: string;
  change: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea id={id} rows={3} value={value} onChange={(e) => change(e.target.value)} />
      ) : (
        <Input id={id} value={value} onChange={(e) => change(e.target.value)} />
      )}
    </div>
  );
}

export function FrontendAdmin() {
  const [tab, setTab] = useState("overview");
  const local = useFrontend();
  const [sampleStatus, setSampleStatus] = useState<Status>("Pending");
  const status: Status = local.application ? local.application.status === "accepted" ? "Accepted" : local.application.status === "rejected" ? "Rejected" : "Pending" : sampleStatus;
  const setStatus = (value: Status) => { setSampleStatus(value); if (local.application) updateFrontend({ application: { ...local.application, status: value === "Accepted" ? "accepted" : value === "Rejected" ? "rejected" : "pending" } }); };
  const applicant = [local.profile.first_name, local.profile.last_name].filter(Boolean).join(" ") || "Sample applicant";
  const applicantEmail = local.profile.email || "student@example.com";
  const [filter, setFilter] = useState("All statuses");
  const [review, setReview] = useState(false);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("All years");
  const [userOpen, setUserOpen] = useState(false);
  const [team, setTeam] = useState(initialTeam);
  const [edit, setEdit] = useState<Member | null>(null);
  const [teamFilter, setTeamFilter] = useState("All specialties");
  const [gallery, setGallery] = useState([
    {
      id: 1,
      title: "Vibe Coding · Day 1",
      category: "Workshops",
      src: "/gallery/vibe-coding-1.jpg",
    },
    {
      id: 2,
      title: "Vibe Coding · AI-House",
      category: "Workshops",
      src: "/gallery/vibe-coding-2.jpg",
    },
  ]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageTitle, setImageTitle] = useState("");
  const [album, setAlbum] = useState("Workshops");
  const [content, setContent] = useState({
    title: "CIA — AI-HOUSE",
    introduction: "The student club of Tissemsilt University.",
    mission: "Learn together, create projects and connect students across six specialties.",
    achievement:
      "Three-day Vibe Coding course under AI-House, taught by club president Mehloul Achraf.",
    email: "club-ai@univ-tissemsilt.dz",
    location: "AI-HOUSE, Tissemsilt University",
    instagram: "",
    facebook: "",
  });
  const [messages, setMessages] = useState([
    { id: 1, subject: "Workshop enquiry", text: "When is the next club workshop?", read: false },
  ]);
  const [remove, setRemove] = useState<(() => void) | null>(null);
  const changed = () => toast.success("Updated in this preview only.");
  const reset = () => {
    setTeam(initialTeam);
    setStatus("Pending");
    setNotes([]);
    setMessages([
      { id: 1, subject: "Workshop enquiry", text: "When is the next club workshop?", read: false },
    ]);
    setGallery([
      {
        id: 1,
        title: "Vibe Coding · Day 1",
        category: "Workshops",
        src: "/gallery/vibe-coding-1.jpg",
      },
      {
        id: 2,
        title: "Vibe Coding · AI-House",
        category: "Workshops",
        src: "/gallery/vibe-coding-2.jpg",
      },
    ]);
    setContent({
      title: "CIA — AI-HOUSE",
      introduction: "The student club of Tissemsilt University.",
      mission: "Learn together, create projects and connect students across six specialties.",
      achievement:
        "Three-day Vibe Coding course under AI-House, taught by club president Mehloul Achraf.",
      email: "club-ai@univ-tissemsilt.dz",
      location: "AI-HOUSE, Tissemsilt University",
      instagram: "",
      facebook: "",
    });
    changed();
  };
  const metrics = [
    ["Registered users", 1, Users],
    ["Applications", 1, ClipboardList],
    ["Pending", status === "Pending" ? 1 : 0, Clock],
    ["Accepted", status === "Accepted" ? 1 : 0, CheckCircle2],
    ["Rejected", status === "Rejected" ? 1 : 0, XCircle],
    ["Team members", team.length, Users],
  ] as const;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <span className="text-xs font-semibold uppercase text-accent">CIA · Administration</span>
          <h1 className="mt-2 font-display text-3xl font-bold">Admin dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Frontend preview · Sample records · Changes reset on refresh
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="size-4" />
            Reset preview
          </Button>
          <Button asChild>
            <Link to="/register">Registration</Link>
          </Button>
        </div>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-muted p-1">
          {["overview", "applications", "users", "team", "gallery", "content", "messages", "settings"].map(
            (name) => (
              <TabsTrigger key={name} value={name} className="capitalize">
                {name}
                {name === "messages" && messages.some((m) => !m.read) ? (
                  <span className="ml-1 text-accent">•</span>
                ) : null}
              </TabsTrigger>
            ),
          )}
        </TabsList>
        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map(([label, count, Icon]) => (
              <div key={label} className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  {label}
                  <Icon className="size-5 text-accent" />
                </div>
                <p className="mt-4 font-display text-4xl font-bold">{count}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="font-display text-xl font-semibold">Awaiting review</h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 sm:flex">
                <img src="/logo.png" alt="CIA" className="size-12 rounded-md object-contain" />
                <div>
                  <p className="break-words font-semibold">{applicant}</p>
                  <p className="text-sm text-muted-foreground">Software Development · Master 1</p>
                </div>
                <Badge status={status} />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setTab("applications");
                  setReview(true);
                }}
              >
                Review application
              </Button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="applications" className="mt-6 space-y-5">
          <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <h2 className="font-display text-xl font-semibold">Membership applications</h2>
            <select
              className={selectClass}
              aria-label="Filter by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All statuses", "Pending", "Accepted", "Rejected"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {filter === "All statuses" || filter === status ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5">
              <div>
                <p className="break-words font-semibold">{applicant}</p>
                <p className="text-sm text-muted-foreground">
                  {applicantEmail} · Software Development
                </p>
              </div>
              <div className="flex gap-3">
                <Badge status={status} />
                <Button variant="outline" size="sm" onClick={() => setReview(true)}>
                  Review
                </Button>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-muted-foreground">
              No applications match this status.
            </p>
          )}
        </TabsContent>
        <TabsContent value="users" className="mt-6 space-y-5">
          <h2 className="font-display text-xl font-semibold">Registered users</h2>
          <div className="flex flex-wrap gap-3">
            <Input
              className="max-w-sm"
              aria-label="Search users"
              placeholder="Search name, email or major"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className={selectClass}
              aria-label="Filter by academic year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option>All years</option>
              <option>Master 1</option>
              <option>1st year (L1)</option>
            </select>
          </div>
          {`${applicant} ${applicantEmail} ${local.profile.major || "Computer Science"}`.toLowerCase().includes(search.toLowerCase()) &&
          (year === "All years" || year === "Master 1") ? (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    {["Name", "Email", "Major", "Year", ""].map((s) => (
                      <th key={s} className="p-4">
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-card">
                    <td className="p-4">{applicant}</td>
                    <td className="p-4">{applicantEmail}</td>
                    <td className="p-4">Computer Science</td>
                    <td className="p-4 whitespace-nowrap">Master 1</td>
                    <td className="p-4">
                      <Button variant="outline" size="sm" onClick={() => setUserOpen(true)}>
                        View
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-12 text-center text-muted-foreground">No users found.</p>
          )}
        </TabsContent>
        <TabsContent value="team" className="mt-6 space-y-5">
          <div className="flex flex-wrap justify-between gap-3">
            <select
              className={selectClass}
              aria-label="Filter team specialty"
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
            >
              <option>All specialties</option>
              {specialties.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <Button
              onClick={() =>
                setEdit({
                  id: 0,
                  name: "",
                  role: "",
                  category: "Members",
                  specialty: "",
                  bio: "",
                  photo: "/logo.png",
                })
              }
            >
              <Plus />
              Add team member
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {team
              .filter((m) => teamFilter === "All specialties" || m.specialty === teamFilter)
              .map((m) => (
                <div
                  key={m.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border border-border bg-card p-4 sm:flex"
                >
                  <img
                    src={m.photo}
                    alt={m.name || "CIA"}
                    className="size-16 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold">{m.name || "—"}</p>
                    <p className="text-sm text-muted-foreground">{m.role}</p>
                    <p className="text-xs text-muted-foreground">{m.category}</p>
                  </div>
                  <div className="col-span-2 flex shrink-0 justify-end sm:col-auto">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Edit ${m.name || "member"}`}
                      onClick={() => setEdit({ ...m })}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete ${m.name || "member"}`}
                      onClick={() =>
                        setRemove(() => () => setTeam((old) => old.filter((x) => x.id !== m.id)))
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
          </div>
          {team.filter((m) => teamFilter === "All specialties" || m.specialty === teamFilter)
            .length === 0 && (
            <p className="py-10 text-center text-muted-foreground">No team members found.</p>
          )}
        </TabsContent>
        <TabsContent value="gallery" className="mt-6">
          <h2 className="mb-5 font-display text-xl font-semibold">Gallery</h2>
          <div className="grid items-end gap-3 border-b border-border pb-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="preview-image">Image</Label>
              <Input
                id="preview-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  const error = checkImage(file, "Image");
                  if (error) {
                    toast.error(error);
                    setImageFile(null);
                  } else setImageFile(file);
                }}
              />
            </div>
            <Field id="preview-title" label="Title" value={imageTitle} change={setImageTitle} />
            <select
              className={selectClass}
              aria-label="New image album"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
            >
              {["Events", "Workshops", "Activities", "Projects"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <Button
              onClick={() => {
                if (!imageFile || !imageTitle.trim()) {
                  toast.error("Choose an image and enter a title.");
                  return;
                }
                setGallery([
                  ...gallery,
                  {
                    id: Date.now(),
                    title: imageTitle.trim(),
                    category: album,
                    src: URL.createObjectURL(imageFile),
                  },
                ]);
                setImageFile(null);
                setImageTitle("");
                changed();
              }}
            >
              <Plus />
              Add image
            </Button>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g) => (
              <div key={g.id} className="overflow-hidden rounded-lg border border-border bg-card">
                <img src={g.src} alt={g.title} className="aspect-[4/3] w-full object-cover" />
                <div className="space-y-3 p-4">
                  <Input
                    aria-label={`Title for image ${g.id}`}
                    value={g.title}
                    onChange={(e) =>
                      setGallery(
                        gallery.map((x) => (x.id === g.id ? { ...x, title: e.target.value } : x)),
                      )
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    <select
                      className={`${selectClass} min-w-0 flex-1`}
                      aria-label={`Album for image ${g.id}`}
                      value={g.category}
                      onChange={(e) =>
                        setGallery(
                          gallery.map((x) =>
                            x.id === g.id ? { ...x, category: e.target.value } : x,
                          ),
                        )
                      }
                    >
                      {["Events", "Workshops", "Activities", "Projects"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete image ${g.id}`}
                      onClick={() =>
                        setRemove(() => () => setGallery((old) => old.filter((x) => x.id !== g.id)))
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="content" className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Website content</h2>
            <Button onClick={changed}>
              <Save />
              Save preview
            </Button>
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
            {Object.entries(content).map(([key, value]) => (
              <Field
                key={key}
                id={`content-${key}`}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                value={value}
                multiline={["introduction", "mission", "achievement"].includes(key)}
                change={(text) => setContent({ ...content, [key]: text })}
              />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="messages" className="mt-6 space-y-4">
          <h2 className="font-display text-xl font-semibold">Contact messages</h2>
          {messages.length === 0 && (
            <p className="py-12 text-center text-muted-foreground">No messages.</p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-lg border border-border bg-card p-5 ${m.read ? "opacity-70" : ""}`}
            >
              <div className="flex justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{m.subject}</h3>
                  <p className="text-xs text-muted-foreground">
                    Sample visitor · visitor@example.com
                  </p>
                </div>
                <div className="flex">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={m.read ? "Mark unread" : "Mark read"}
                    onClick={() =>
                      setMessages(
                        messages.map((x) => (x.id === m.id ? { ...x, read: !x.read } : x)),
                      )
                    }
                  >
                    {m.read ? <Mail /> : <MailOpen />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete message"
                    onClick={() =>
                      setRemove(() => () => setMessages((old) => old.filter((x) => x.id !== m.id)))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <p className="mt-4 text-sm">{m.text}</p>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="settings" className="glass-panel mt-6 rounded-lg p-4 sm:p-6"><h2 className="mb-5 font-display text-2xl font-semibold">Settings</h2><DocumentSettings /></TabsContent>
      </Tabs>
      <Dialog open={review} onOpenChange={setReview}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{applicant}</DialogTitle>
            <DialogDescription>Temporary application · {applicantEmail}</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt="CIA" className="size-20 rounded-md object-contain" />
            <div className="space-y-2">
              <Badge status={status} />
              <p className="text-sm">Software Development</p>
              <p className="text-xs text-muted-foreground">
                {local.application ? "Enrollment certificate attached" : "No certificate attached"}
              </p>
            </div>
          </div>
          <div>
            <Label>Experience</Label>
            <p className="mt-2 rounded-md bg-muted p-3 text-sm">
              {local.application?.experience || "Sample experience: university web development projects and an interest in AI."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["Accepted", "Rejected", "Pending"] as const).map((s) => (
              <Button
                key={s}
                variant={s === "Rejected" ? "destructive" : s === "Pending" ? "outline" : "default"}
                onClick={() => {
                  setStatus(s);
                  changed();
                }}
              >
                {s === "Accepted" ? "Accept" : s === "Rejected" ? "Reject" : "Set pending"}
              </Button>
            ))}
          </div>
          <DocumentSettings />
          <Label htmlFor="review-note">Internal review notes</Label>
          {notes.map((n, i) => (
            <p key={i} className="break-words rounded-md bg-muted p-3 text-sm">
              {n}
            </p>
          ))}
          <Textarea
            id="review-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
          />
          <Button
            disabled={!note.trim()}
            onClick={() => {
              setNotes([...notes, note.trim()]);
              setNote("");
              changed();
            }}
          >
            Add note
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={userOpen} onOpenChange={setUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{applicant}</DialogTitle>
            <DialogDescription>Temporary student profile</DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-4">
            {[
              ["Email", applicantEmail],
              ["Major", local.profile.major || "Computer Science"],
              ["Academic year", local.profile.academic_year || "Master 1"],
              ["Interests", local.profile.interests || "AI and web development"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="break-words text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <DocumentSettings />
        </DialogContent>
      </Dialog>
      <Dialog open={!!edit} onOpenChange={(open) => !open && setEdit(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{edit?.id ? "Edit team member" : "Add team member"}</DialogTitle>
            <DialogDescription>Temporary preview changes</DialogDescription>
          </DialogHeader>
          {edit && (
            <div className="space-y-4">
              <Field
                id="member-name"
                label="Full name"
                value={edit.name}
                change={(name) => setEdit({ ...edit, name })}
              />
              <Field
                id="member-role"
                label="Position / role"
                value={edit.role}
                change={(role) => setEdit({ ...edit, role })}
              />
              <div className="grid gap-3">
                <Label htmlFor="member-category">Category</Label>
                <select
                  id="member-category"
                  className={selectClass}
                  value={edit.category}
                  onChange={(e) => setEdit({ ...edit, category: e.target.value })}
                >
                  {categories.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <Label htmlFor="member-specialty">Specialty</Label>
                <select
                  id="member-specialty"
                  className={selectClass}
                  value={edit.specialty}
                  onChange={(e) => setEdit({ ...edit, specialty: e.target.value })}
                >
                  <option value="">None</option>
                  {specialties.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <Field
                id="member-bio"
                label="Short biography"
                multiline
                value={edit.bio}
                change={(bio) => setEdit({ ...edit, bio })}
              />
              <Label htmlFor="member-photo">Profile picture</Label>
              <Input
                id="member-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  const error = checkImage(file, "Profile picture");
                  if (error || !file) {
                    toast.error(error ?? "Choose an image.");
                    return;
                  }
                  setEdit({ ...edit, photo: URL.createObjectURL(file) });
                }}
              />
              <img
                src={edit.photo}
                alt="Member preview"
                className="size-20 rounded-md object-cover"
              />
              <Button
                className="w-full"
                onClick={() => {
                  setTeam(
                    edit.id
                      ? team.map((m) => (m.id === edit.id ? edit : m))
                      : [...team, { ...edit, id: Date.now() }],
                  );
                  setEdit(null);
                  changed();
                }}
              >
                <Save />
                Save member
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!remove} onOpenChange={(open) => !open && setRemove(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this item?</DialogTitle>
            <DialogDescription>This removes it from the preview only.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRemove(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                remove?.();
                setRemove(null);
                changed();
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
