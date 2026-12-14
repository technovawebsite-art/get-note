export default function Initials({ name = "", className = "" }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card font-mono text-[10px] uppercase tracking-widest text-muted-foreground ${className}`}
    >
      {initials || "·"}
    </span>
  );
}