import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function NewConversationDialog({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Donne un nom au groupe.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onCreate({ name: trimmed });
      setName("");
      setOpen(false);
    } catch (e) {
      setError("Impossible de créer le groupe pour le moment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Nouveau groupe"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal tracking-tight">Nouveau groupe</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Un code sera généré : partage-le pour inviter des personnes.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Nom</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Le groupe"
              className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground/30"
            />
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-md bg-foreground py-2.5 text-sm font-medium text-background transition-opacity disabled:opacity-40"
          >
            {saving ? "Création…" : "Créer le groupe"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}