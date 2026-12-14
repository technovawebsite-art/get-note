import { createFileRoute, redirect } from "@tanstack/react-router";
import ChatShell from "@/components/chat/ChatShell";
import { isUnlocked } from "@/lib/decoyCode";

export const Route = createFileRoute("/messages")({
  ssr: false,
  beforeLoad: () => {
    if (!isUnlocked()) throw redirect({ to: "/" });
  },
  component: ChatShell,
  head: () => ({
    meta: [{ title: "Notes" }, { name: "description", content: "Notes" }],
  }),
});