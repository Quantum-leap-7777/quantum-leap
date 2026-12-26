/**
 * Optional invite names live only in the URL fragment (`#from=`).
 * The fragment is never sent to a server. Nothing is stored.
 */

export const FROM_NAME_MAX = 28;

const ALLOWED_NAME = /^[\p{L}\p{M}\p{N}]+(?:[ '\u2019-][\p{L}\p{M}\p{N}]+)*$/u;

/** Trim, collapse spaces, drop tags and controls, then keep only a safe name. */
export function sanitizeFromName(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  let value = raw.replace(/[\u0000-\u001F\u007F-\u009F]/g, "");
  if (/[<>]/.test(value)) return null;
  value = value.replace(/<[^>]*>/g, "");
  value = value.trim().replace(/\s+/g, " ");
  if (!value || value.length > FROM_NAME_MAX) return null;
  if (!ALLOWED_NAME.test(value)) return null;
  return value;
}

function decodeFragment(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

/** Read `#from=` from a location hash. Empty or unsafe values return null. */
export function parseFromHash(hash: string | null | undefined): string | null {
  if (typeof hash !== "string" || hash.length === 0) return null;
  const trimmed = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!trimmed.toLowerCase().startsWith("from=")) return null;
  const decoded = decodeFragment(trimmed.slice(5));
  if (decoded === null) return null;
  return sanitizeFromName(decoded);
}

/** Build a same-origin invite URL. The name stays in the fragment. */
export function buildFromInviteUrl(
  origin: string,
  path: string,
  rawName: string | null | undefined,
): string {
  const base = `${origin.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  const name = sanitizeFromName(rawName ?? "");
  if (!name) return base;
  return `${base}#from=${encodeURIComponent(name)}`;
}

export function welcomeText(template: string, name: string): string {
  return template.replaceAll("{name}", name);
}
