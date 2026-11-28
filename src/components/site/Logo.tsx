export function Logo({ className = "h-10" }: { className?: string }) {
  return <img src="/logo.png" alt="CIA — AI-HOUSE Tissemsilt University" className={`${className} w-auto`} width={780} height={270} />;
}
