// Helpers serveur : identité anonyme par appareil et contrôle d'accès aux groupes.

export async function hashSecret(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function findDevice(service, deviceId) {
  const page = await service.entities.Device.filter({ device_id: deviceId }, { limit: 1 });
  return (page.items || [])[0] || null;
}

// Vérifie que l'appareil possède bien le secret associé à son identifiant.
export async function requireDevice(service, deviceId, secret) {
  const device = await findDevice(service, deviceId);
  if (!device) return null;
  const hash = await hashSecret(secret);
  return hash === device.secret_hash ? device : null;
}

// Un appareil ne voit une conversation que s'il figure dans ses membres.
export async function requireMembership(service, conversationId, deviceId) {
  const conversation = await service.entities.ChatGroup.get(conversationId).catch(() => null);
  if (!conversation) return null;
  const members = conversation.member_device_ids || [];
  return members.includes(deviceId) ? conversation : null;
}

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function randomCode(length = 6) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes)
    .map((byte) => ALPHABET[byte % ALPHABET.length])
    .join("");
}