import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { api } from "@/lib/api";
import { DECOY_CODE, unlock } from "@/lib/decoyCode";
import { formatStamp } from "@/lib/chatTime";
import NoteEditor from "./NoteEditor";

const SEED = [
  { title: "Courses", content: "Pain, café, lessive" },
  { title: "Idées", content: "Ranger le garage ce week-end" },
  { title: "À faire", content: "Rappeler le garage" },
];

export default function NotesApp() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      let items = await api.listNotes();

      if (items.length === 0 && !window.localStorage.getItem("notes-init")) {
        await Promise.all(SEED.map((note) => api.createNote(note)));
        window.localStorage.setItem("notes-init", "1");
        items = await api.listNotes();
      }

      if (!cancelled) {
        setNotes(items);
        setLoading(false);
      }
    };

    run().catch(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const value = query.trim();

    if (value === DECOY_CODE) {
      setQuery("");
      unlock();
      navigate({ to: "/messages" });
      return;
    }

    setSearch(value);
  };

  const handleSave = async (note) => {
    if (note.id) {
      const updated = await api.updateNote({ id: note.id, title: note.title, content: note.content });
      setNotes((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } else {
      const created = await api.createNote({ title: note.title, content: note.content });
      setNotes((current) => [created, ...current]);
    }
    setEditing(null);
    setCreating(false);
  };

  const handleDelete = async (id) => {
    await api.deleteNote(id);
    setNotes((current) => current.filter((item) => item.id !== id));
    setEditing(null);
  };

  if (creating || editing) {
    return (
      <NoteEditor
        note={editing}
        onSave={handleSave}
        onDelete={handleDelete}
        onCancel={() => {
          setEditing(null);
          setCreating(false);
        }}
      />
    );
  }

  const term = search.toLowerCase();
  const visible = term
    ? notes.filter((note) => `${note.title} ${note.content}`.toLowerCase().includes(term))
    : notes;

  return (
    <div className="flex h-[100dvh] flex-col bg-background text-foreground">
      <header className="border-b border-border/70 px-5 pb-3 pt-6">
        <div className="flex items-end justify-between">
          <h1 className="text-3xl font-medium tracking-tight">Notes</h1>
          <button
            onClick={() => setCreating(true)}
            aria-label="Nouvelle note"
            className="mb-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Plus className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>
        <form onSubmit={handleSearch} className="mt-4 flex items-center gap-2 rounded-lg bg-secondary/70 px-3 py-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.6} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/80"
          />
        </form>
      </header>

      <div className="flex-1 overflow-y-auto">
        {loading && (
          <p className="px-5 py-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">chargement</p>
        )}

        {!loading && visible.length === 0 && (
          <p className="px-5 py-10 text-sm text-muted-foreground">Aucune note pour le moment.</p>
        )}

        {visible.map((note) => (
          <button
            key={note.id}
            onClick={() => setEditing(note)}
            className="block w-full border-b border-border/60 px-5 py-3.5 text-left transition-colors hover:bg-secondary/30"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-sm font-medium">{note.title || "Sans titre"}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                {formatStamp(note.updated_date)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{note.content || "Vide"}</p>
          </button>
        ))}
      </div>
    </div>
  );
}