// Code discret qui révèle la messagerie. Modifie cette valeur pour en changer.
export const DECOY_CODE = import.meta.env.VITE_NOTES_SHORTCUT || "demo";

const KEY = "messagerie";

export function unlock() {
  window.sessionStorage.setItem(KEY, "1");
}

export function isUnlocked() {
  return window.sessionStorage.getItem(KEY) === "1";
}

export function lock() {
  window.sessionStorage.removeItem(KEY);
}