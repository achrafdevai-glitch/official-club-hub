import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, MapPin, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { contentQuery } from "@/lib/queries";
import { PageHero } from "@/components/site/ui";
import { Socials } from "@/components/site/Socials";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  subject: z.string().trim().max(200),
  message: z.string().trim().min(1, "Message is required.").max(2000, "Message must be under 2000 characters."),
});

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Get in touch with the CIA club at AI-HOUSE Tissemsilt University."),
  component: Contact,
});

function Contact() {
  const { data } = useQuery(contentQuery);
  const c = data?.["contact"] ?? {};
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { toast.error(r.error.issues[0]?.message ?? "Invalid form"); return; }
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert(r.data);
    setBusy(false);
    if (error) { toast.error("Could not send your message. Please try again."); return; }
    toast.success("Message sent! We'll get back to you soon.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk" sub="Questions, partnerships or ideas — we'd love to hear from you." />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-5">
          {[{ I: Mail, v: c["email"] }, { I: Phone, v: c["phone"] }, { I: MapPin, v: c["location"] }].filter((x) => x.v).map(({ I, v }, i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><I className="shrink-0 text-accent" /><span className="min-w-0">{v}</span></div>
          ))}
          <Socials contact={c} className="text-primary" />
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" value={form.name} onChange={set("name")} maxLength={100} /></div>
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={form.email} onChange={set("email")} maxLength={255} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="subject">Subject</Label><Input id="subject" value={form.subject} onChange={set("subject")} maxLength={200} /></div>
          <div className="space-y-2"><Label htmlFor="message">Message</Label><Textarea id="message" rows={6} value={form.message} onChange={set("message")} maxLength={2000} /></div>
          <Button type="submit" disabled={busy} className="rounded-full">{busy ? "Sending..." : "Send message"}</Button>
        </form>
      </div>
    </>
  );
}
