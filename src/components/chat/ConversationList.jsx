import { Search } from "lucide-react";
import Initials from "./Initials";
import NewConversationDialog from "./NewConversationDialog";
import JoinConversationDialog from "./JoinConversationDialog";
import { formatStamp } from "@/lib/chatTime";

export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  userName,
  onNew,
  onJoin,
  onNotes,
  loading,
}) {
  return (
    <>
      <div className="border-b border-border/70 px-5 pb-4 pt-6">
        <div className="flex items-baseline justify-between">
          <h1 className="font-display text-3xl leading-none tracking-tight">groupe</h1>
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">privé</span>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-full bg-secondary/70 px-3 py-2">
            <Search className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.6} />
            <input
              placeholder="Rechercher"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/80"
            />
          </div>
          <JoinConversationDialog onJoin={onJoin} />
          <NewConversationDialog onCreate={onNew} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading && (
          <p className="px-5 py-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">chargement</p>
        )}

        {!loading && conversations.length === 0 && (
          <div className="px-5 py-10">
            <p className="font-display text-xl leading-snug tracking-tight">Aucun groupe pour l'instant.</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Crée un groupe avec le bouton + et partage son code pour inviter des personnes.
            </p>
          </div>
        )}

        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            onClick={() => onSelect(conversation.id)}
            className={`flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors ${
              activeId === conversation.id ? "bg-secondary/60" : "hover:bg-secondary/35"
            }`}
          >
            <Initials name={conversation.name} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium">{conversation.name}</span>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  {formatStamp(conversation.last_message_at)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {conversation.last_message || "Nouveau groupe"}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 border-t border-border/70 px-5 py-4">
        <Initials name={userName} className="h-8 w-8" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{userName}</p>
          <button
            onClick={onNotes}
            className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            notes
          </button>
        </div>
      </div>
    </>
  );
}