import { Facebook, Instagram, Linkedin, Github } from "lucide-react";
const items = [
  { key: "facebook", Icon: Facebook, label: "Facebook" },
  { key: "instagram", Icon: Instagram, label: "Instagram" },
  { key: "linkedin", Icon: Linkedin, label: "LinkedIn" },
  { key: "github", Icon: Github, label: "GitHub" },
];
export function Socials({ contact, className = "" }: { contact: Record<string, any>; className?: string }) {
  return (
    <div className={`flex gap-2 ${className}`}>
      {items.filter((i) => contact[i.key]).map(({ key, Icon, label }) => (
        <a key={key} href={contact[key]} target="_blank" rel="noreferrer" aria-label={label}
          className="grid size-10 place-items-center rounded-full border border-current/20 transition hover:bg-accent hover:text-accent-foreground">
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
