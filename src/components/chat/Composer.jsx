import { useState } from "react";
import { ArrowUp } from "lucide-react";

export default function Composer({ onSend, placeholder = "Écrire un message" }) {
  const [value, setValue] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const body = value.trim();
    if (!body) return;
    onSend(body);
    setValue("");
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2 border-t border-border/70 bg-background px-4 py-3">
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="flex-1 rounded-full border border-border bg-card px-4 py-2.5 text-sm outline-none transition-colors focus:border-foreground/30 placeholder:text-muted-foreground/80"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background transition-opacity disabled:opacity-20"
        aria-label="Envoyer"
      >
        <ArrowUp className="h-4 w-4" strokeWidth={2} />
      </button>
    </form>
  );
}