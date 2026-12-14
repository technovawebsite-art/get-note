import { createFileRoute } from "@tanstack/react-router";
import NotesApp from "@/components/notes/NotesApp";

export const Route = createFileRoute("/")({
  ssr: false,
  component: NotesApp,
  head: () => ({
    meta: [{ title: "Notes" }, { name: "description", content: "Notes" }],
  }),
});