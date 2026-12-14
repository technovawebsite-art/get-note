import { getIdentity } from "@/lib/device";
import {
  createGroup,
  createNote,
  deleteNote,
  joinGroup,
  listGroups,
  listMessages,
  listNotes,
  openSession,
  sendMessage,
  updateNote,
} from "@/lib/server-fns";

function identity() {
  const { deviceId, secret } = getIdentity();
  return { deviceId, secret };
}

export const api = {
  openSession: (nickname) => openSession({ data: { ...identity(), ...(nickname ? { nickname } : {}) } }),

  listNotes: () => listNotes({ data: identity() }),
  createNote: (note) => createNote({ data: { ...identity(), ...note } }),
  updateNote: (note) => updateNote({ data: { ...identity(), ...note } }),
  deleteNote: (id) => deleteNote({ data: { ...identity(), id } }),

  listGroups: () => listGroups({ data: identity() }),
  createGroup: (name) => createGroup({ data: { ...identity(), name } }),
  joinGroup: (code) => joinGroup({ data: { ...identity(), code } }),

  listMessages: (conversationId) => listMessages({ data: { ...identity(), conversationId } }),
  sendMessage: (conversationId, body) => sendMessage({ data: { ...identity(), conversationId, body } }),
};