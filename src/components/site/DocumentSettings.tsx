import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { useFrontend } from "@/lib/frontend-store";
import { Button } from "@/components/ui/button";

export function AttachmentPreview({ file, label }: { file: File | null; label: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => { if (!file) { setUrl(""); return; } const value = URL.createObjectURL(file); setUrl(value); return () => URL.revokeObjectURL(value); }, [file]);
  return <article className="min-w-0 space-y-3 rounded-lg border border-border bg-card/60 p-4">
    <h3 className="font-medium">{label}</h3>
    {!file || !url ? <p className="text-sm text-muted-foreground">No file attached.</p> : <>
      {file.type === "application/pdf" ? <><object data={url} type="application/pdf" aria-label={label} className="h-72 w-full rounded-md bg-muted"><div className="grid h-full place-content-center gap-3 text-center"><FileText className="mx-auto size-10 text-accent" /><p className="text-sm">PDF preview unavailable on this device.</p></div></object></> : <img src={url} alt={label} className="h-52 w-full rounded-md bg-muted object-contain" />}
      <p className="break-all text-xs text-muted-foreground">{file.name}</p>
      <Button asChild variant="outline" size="sm"><a href={url} target="_blank" rel="noreferrer">Open file</a></Button>{" "}
      <Button asChild variant="ghost" size="icon" aria-label={`Download ${label}`}><a href={url} download={file.name}><Download className="size-4" /></a></Button>
    </>}
  </article>;
}

export function DocumentSettings() {
  const { front, back, application } = useFrontend();
  return <section className="space-y-5"><h2 className="font-display text-xl font-semibold">My documents</h2><div className="grid gap-4 md:grid-cols-2"><AttachmentPreview file={front} label="Student card — front" /><AttachmentPreview file={back} label="Student card — back" /><AttachmentPreview file={application?.certificate ?? null} label="Enrollment certificate" /><AttachmentPreview file={application?.photo ?? null} label="Profile picture" /></div><p className="text-xs text-muted-foreground">Temporary files · Cleared when this page is refreshed.</p></section>;
}