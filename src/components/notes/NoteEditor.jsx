import { useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";

export default function NoteEditor({ note, onSave, onDelete, onCancel }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    await onSave({ id: note?.id, title: title.trim() || "Sans titre", content });
    setSaving(false);
  };

  return (
    <form onSubmit={submit} className="flex h-[100dvh] flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <button type="button" onClick={onCancel} aria-label="Retour" className="text-muted-foreground">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
        </button>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">note</span>
        <div className="flex items-center gap-4">
          {note?.id && (
            <button type="button" onClick={() => onDelete(note.id)} aria-label="Supprimer" className="text-muted-foreground">
              <Trash2 className="h-4 w-4" strokeWidth={1.6} />
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="text-xs font-medium text-foreground disabled:opacity-40"
          >
            {saving ? "…" : "OK"}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Titre"
          className="w-full bg-transparent text-xl font-medium outline-none placeholder:text-muted-foreground/60"
        />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Écrire…"
          rows={14}
          className="mt-3 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted-foreground/60"
        />
      </div>
    </form>
  );
}