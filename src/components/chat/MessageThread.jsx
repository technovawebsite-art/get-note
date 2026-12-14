import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import Composer from "./Composer";
import GroupCode from "./GroupCode";

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground">aucune conversation</span>
      <p className="mt-4 max-w-xs font-display text-2xl leading-snug tracking-tight">
        Choisis un groupe pour ouvrir la discussion.
      </p>
      <span className="mt-6 h-px w-10 bg-border" />
    </div>
  );
}

export default function MessageThread({ conversation, messages, onBack, onSend }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, conversation?.id]);

  if (!conversation) return <EmptyState />;

  const memberCount = conversation.members?.length || conversation.member_emails?.length || 0;

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-border/70 px-4 py-4 md:px-6">
        <button onClick={onBack} className="md:hidden" aria-label="Retour">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium">{conversation.name}</h2>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {memberCount} membres
          </p>
        </div>
        <GroupCode code={conversation.join_code} />
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-6 md:px-6">
        {messages.length === 0 && (
          <p className="py-10 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            aucun message
          </p>
        )}

        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const showSender =
            conversation.kind === "group" && !message.own && (!previous || previous.sender !== message.sender);

          return (
            <div key={message.id} className={`flex ${message.own ? "justify-end" : "justify-start"}`}>
              <div className={`flex max-w-[80%] flex-col ${message.own ? "items-end" : "items-start"}`}>
                {showSender && <span className="mb-1 px-1 text-[11px] text-muted-foreground">{message.sender}</span>}
                <div
                  className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    message.own
                      ? "rounded-br-md bg-foreground text-background"
                      : "rounded-bl-md border border-border bg-card"
                  }`}
                >
                  {message.body}
                </div>
                <span className="mt-1 px-1 font-mono text-[9px] text-muted-foreground/70">{message.time}</span>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <Composer onSend={onSend} />
    </div>
  );
}