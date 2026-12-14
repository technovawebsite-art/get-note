import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import ConversationList from "./ConversationList";
import MessageThread from "./MessageThread";
import NicknameScreen from "./NicknameScreen";
import { formatClock } from "@/lib/chatTime";
import { lock } from "@/lib/decoyCode";
import { getIdentity, rememberNickname } from "@/lib/device";
import { api } from "@/lib/api";

export default function ChatShell() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [nickname, setNickname] = useState("");
  const [myDeviceId, setMyDeviceId] = useState("");
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);

  const active = conversations.find((conversation) => conversation.id === activeId) || null;

  useEffect(() => {
    setMyDeviceId(getIdentity().deviceId);

    let cancelled = false;
    api
      .openSession()
      .then((session) => {
        if (!cancelled) setNickname(session.nickname || "");
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Liste des groupes, rafraîchie en continu.
  useEffect(() => {
    if (!nickname) return;

    let stop = false;
    const load = () =>
      api
        .listGroups()
        .then((items) => {
          if (stop) return;
          setConversations(items);
          setLoading(false);
        })
        .catch(() => {});

    load();
    const timer = setInterval(load, 4000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [nickname]);

  // Messages du groupe ouvert, rafraîchis en continu.
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }

    let stop = false;
    const load = () =>
      api
        .listMessages(activeId)
        .then((items) => {
          if (!stop) setMessages(items);
        })
        .catch(() => {});

    load();
    const timer = setInterval(load, 2000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [activeId]);

  const handleNickname = async (value) => {
    const session = await api.openSession(value);
    const name = session.nickname || value;
    rememberNickname(name);
    setNickname(name);
  };

  const handleCreate = async ({ name }) => {
    const created = await api.createGroup(name);
    setConversations((current) => [created, ...current]);
    setActiveId(created.id);
  };

  const handleJoin = async (code) => {
    const result = await api.joinGroup(code);
    if (!result?.ok) return false;

    const items = await api.listGroups();
    setConversations(items);
    setActiveId(result.id);
    return true;
  };

  const handleSend = async (body) => {
    if (!active) return;
    const created = await api.sendMessage(active.id, body);
    setMessages((current) => (current.some((message) => message.id === created.id) ? current : [...current, created]));
  };

  const threadMessages = messages.map((message) => ({
    id: message.id,
    sender: message.sender_name || "anonyme",
    body: message.body,
    time: formatClock(message.created_date),
    own: message.sender_device_id === myDeviceId,
  }));

  if (ready && !nickname) return <NicknameScreen onSubmit={handleNickname} />;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground">
      <aside
        className={`w-full flex-col border-border md:flex md:w-[320px] md:shrink-0 md:border-r ${
          active ? "hidden" : "flex"
        }`}
      >
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={setActiveId}
          userName={nickname}
          onNew={handleCreate}
          onJoin={handleJoin}
          onNotes={() => {
            lock();
            navigate({ to: "/" });
          }}
          loading={loading || !ready}
        />
      </aside>

      <main className={`min-w-0 flex-1 flex-col md:flex ${active ? "flex" : "hidden"}`}>
        <MessageThread
          conversation={active}
          messages={active ? threadMessages : []}
          onBack={() => setActiveId(null)}
          onSend={handleSend}
        />
      </main>
    </div>
  );
}