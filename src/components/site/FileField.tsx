import { Label } from "@/components/ui/label";
export function FileField({ id, label, accept, onChange, file, hint }: { id: string; label: string; accept: string; onChange: (f: File | null) => void; file: File | null; hint?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3 text-sm transition hover:border-accent">
        <span className="min-w-0 truncate text-muted-foreground">{file ? file.name : hint ?? "Choose a file"}</span>
        <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground">Browse</span>
      </label>
      <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </div>
  );
}
export const MAX_FILE = 5 * 1024 * 1024;
export function checkImage(f: File | null, name: string) {
  if (!f) return `${name} is required.`;
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return `${name} must be a JPG, PNG or WebP image.`;
  if (f.size > MAX_FILE) return `${name} must be smaller than 5 MB.`;
  return null;
}
export function checkPdf(f: File | null, name: string) {
  if (!f) return `${name} is required.`;
  if (f.type !== "application/pdf") return `${name} must be a PDF file.`;
  if (f.size > MAX_FILE) return `${name} must be smaller than 5 MB.`;
  return null;
}
export const ext = (f: File) => (f.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
