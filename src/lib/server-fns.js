import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  findDevice,
  hashSecret,
  randomCode,
  requireDevice,
  requireMembership,
} from "@/lib/chat.server";

const Identity = {
  deviceId: z.string().trim().min(8).max(64),
  secret: z.string().min(16).max(128),
};

function unauthorized() {
  return Object.assign(new Error("unauthorized"), { status: 401 });
}

function forbidden() {
  return Object.assign(new Error("forbidden"), { status: 403 });
}

// Résout l'appareil appelant : enregistre l'appareil à sa première utilisation,
// puis refuse tout identifiant ou secret invalide.
async function identify(context, data) {
  const service = context.getBase44().asServiceRole;
  const device = await requireDevice(service, data.deviceId, data.secret);
  if (device) return { service, device };

  // Identifiant déjà pris par un autre secret : on refuse la prise de contrôle.
  if (await findDevice(service, data.deviceId)) throw unauthorized();

  const created = await service.entities.Device.create({
    device_id: data.deviceId,
    secret_hash: await hashSecret(data.secret),
    nickname: "",
  });

  return { service, device: created };
}

// Ouvre (ou crée) l'identité anonyme de l'appareil, et enregistre le pseudonyme.
export const openSession = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, nickname: z.string().trim().min(1).max(40).optional() }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const existing = await requireDevice(service, data.deviceId, data.secret);

    if (existing) {
      if (data.nickname && data.nickname !== existing.nickname) {
        await service.entities.Device.update(existing.id, { nickname: data.nickname });
        return { nickname: data.nickname };
      }
      return { nickname: existing.nickname || "" };
    }

    // Identifiant déjà pris par un autre secret : on refuse la prise de contrôle.
    if (await findDevice(service, data.deviceId)) throw unauthorized();

    const created = await service.entities.Device.create({
      device_id: data.deviceId,
      secret_hash: await hashSecret(data.secret),
      nickname: data.nickname || "",
    });

    return { nickname: created.nickname || "" };
  });

export const listNotes = createServerFn({ method: "POST" })
  .validator(z.object(Identity))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const page = await service.entities.Memo.filter(
      { owner_device_id: device.device_id },
      { sort: "-updated_date", limit: 100 },
    );
    return page.items || [];
  });

export const createNote = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, title: z.string().trim().min(1).max(120), content: z.string().max(5000) }))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    return service.entities.Memo.create({
      title: data.title,
      content: data.content,
      owner_device_id: device.device_id,
    });
  });

export const updateNote = createServerFn({ method: "POST" })
  .validator(
    z.object({
      ...Identity,
      id: z.string().min(1),
      title: z.string().trim().min(1).max(120),
      content: z.string().max(5000),
    }),
  )
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const note = await service.entities.Memo.get(data.id).catch(() => null);
    if (!note || note.owner_device_id !== device.device_id) throw forbidden();
    return service.entities.Memo.update(data.id, { title: data.title, content: data.content });
  });

export const deleteNote = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const note = await service.entities.Memo.get(data.id).catch(() => null);
    if (!note || note.owner_device_id !== device.device_id) throw forbidden();
    await service.entities.Memo.delete(data.id);
    return { ok: true };
  });

export const listGroups = createServerFn({ method: "POST" })
  .validator(z.object(Identity))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const page = await service.entities.ChatGroup.filter(
      { member_device_ids: device.device_id },
      { sort: "-updated_date", limit: 100 },
    );
    return page.items || [];
  });

export const createGroup = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, name: z.string().trim().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const nickname = device.nickname || "anonyme";

    return service.entities.ChatGroup.create({
      name: data.name,
      kind: "group",
      join_code: randomCode(),
      member_device_ids: [device.device_id],
      members: [{ device_id: device.device_id, name: nickname }],
      last_message: "",
      last_message_at: new Date().toISOString(),
      last_sender_name: "",
    });
  });

export const joinGroup = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, code: z.string().trim().min(1).max(32) }))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const code = data.code.toLowerCase().replace(/\s+/g, "");

    const page = await service.entities.ChatGroup.filter({ join_code: code }, { limit: 1 });
    const conversation = (page.items || [])[0];
    if (!conversation) return { ok: false };

    const memberIds = conversation.member_device_ids || [];
    if (memberIds.includes(device.device_id)) return { ok: true, id: conversation.id };

    const members = (conversation.members || []).filter((member) => member?.device_id !== device.device_id);

    await service.entities.ChatGroup.update(conversation.id, {
      member_device_ids: [...memberIds, device.device_id],
      members: [...members, { device_id: device.device_id, name: device.nickname || "anonyme" }],
    });

    return { ok: true, id: conversation.id };
  });

export const listMessages = createServerFn({ method: "POST" })
  .validator(z.object({ ...Identity, conversationId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const conversation = await requireMembership(service, data.conversationId, device.device_id);
    if (!conversation) throw forbidden();

    const page = await service.entities.ChatMessage.filter(
      { conversation_id: conversation.id },
      { sort: "created_date", limit: 300 },
    );
    return page.items || [];
  });

export const sendMessage = createServerFn({ method: "POST" })
  .validator(
    z.object({ ...Identity, conversationId: z.string().min(1), body: z.string().trim().min(1).max(2000) }),
  )
  .handler(async ({ data, context }) => {
    const { service, device } = await identify(context, data);
    const conversation = await requireMembership(service, data.conversationId, device.device_id);
    if (!conversation) throw forbidden();

    const nickname = device.nickname || "anonyme";
    const message = await service.entities.ChatMessage.create({
      conversation_id: conversation.id,
      body: data.body,
      sender_device_id: device.device_id,
      sender_name: nickname,
    });

    await service.entities.ChatGroup.update(conversation.id, {
      last_message: data.body.slice(0, 120),
      last_message_at: new Date().toISOString(),
      last_sender_name: nickname,
    });

    return message;
  });