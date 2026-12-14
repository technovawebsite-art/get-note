import { useState } from "react";
import { KeyRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function JoinConversationDialog({ onJoin }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) return;

    setBusy(true);
    setError("");
    const ok = await onJoin(value);
    setBusy(false);

    if (ok) {
      setCode("");
      setOpen(false);
    } else {
      setError("Ce code ne correspond à aucun groupe.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Rejoindre un groupe"
        >
          <KeyRound className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal tracking-tight">Rejoindre</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Saisis le code du groupe qu'on t'a donné.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 pt-2">
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="code"
            autoCapitalize="none"
            className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-center font-mono text-sm lowercase tracking-[0.2em] outline-none focus:border-foreground/30"
          />

          {error && <p className="text-xs text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="w-full rounded-md bg-foreground py-2.5 text-sm font-medium text-background transition-opacity disabled:opacity-40"
          >
            {busy ? "…" : "Entrer"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}