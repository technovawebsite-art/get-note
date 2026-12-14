// Identité anonyme de l'appareil : un identifiant public et un secret local.
const KEY = "gc.identity";

function randomSecret() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function saveIdentity(identity) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(identity));
  } catch (e) {
    // stockage indisponible : l'identité reste en mémoire pour la session
  }
}

export function getIdentity() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.deviceId && parsed?.secret) return parsed;
    }
  } catch (e) {
    // ignore
  }

  const identity = {
    deviceId: crypto.randomUUID ? crypto.randomUUID() : randomSecret(),
    secret: randomSecret(),
    nickname: "",
  };
  saveIdentity(identity);
  return identity;
}

export function rememberNickname(nickname) {
  saveIdentity({ ...getIdentity(), nickname });
}