import { useState } from "react";

export default function NicknameScreen({ onSubmit }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const value = name.trim();
    if (!value) return;

    setBusy(true);
    setError("");
    try {
      await onSubmit(value);
    } catch (e) {
      setError("Impossible d'enregistrer ce pseudonyme.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-[100dvh] items-center justify-center bg-background px-6 text-foreground">
      <form onSubmit={submit} className="w-full max-w-xs space-y-4">
        <div>
          <h1 className="font-display text-3xl tracking-tight">Un pseudonyme</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Aucun compte, aucun email. Juste un nom que les autres verront.
          </p>
        </div>

        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="pseudonyme"
          maxLength={40}
          className="w-full rounded-md border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-foreground/30"
        />

        {error && <p className="text-xs text-destructive">{error}</p>}

        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="w-full rounded-md bg-foreground py-2.5 text-sm font-medium text-background transition-opacity disabled:opacity-40"
        >
          {busy ? "…" : "Entrer"}
        </button>
      </form>
    </div>
  );
}