/** Home (`/`) First Load JS budget used by `npm run verify`. */
export const HOME_FIRST_LOAD_JS_LIMIT_KB = 116;

/** Next.js version this budget was measured against. */
export const REQUIRED_NEXT_VERSION = "15.5.29";

const HOME_ROUTE_LINE = /[○●]\s+\/\s{2,}/;
/** Last size-like token on the Home row, including N/A, commas, MB, and GB. */
const SIZE_TOKEN =
  /(N\/A(?:\s+(?:B|kB|MB|GB))?|(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\s*(?:B|kB|MB|GB))\b/gi;

/**
 * Convert a Next.js size token such as `128 B`, `116 kB`, or `1.2 MB` into kilobytes.
 * Next.js pretty-bytes uses 1000 as the step between units.
 * @param {number} value
 * @param {string} unit
 */
export function sizeToKilobytes(value, unit) {
  if (unit === "B") return value / 1000;
  if (unit === "kB") return value;
  if (unit === "MB") return value * 1000;
  if (unit === "GB") return value * 1000 * 1000;
  throw new Error(`Unsupported Next.js size unit: ${unit}`);
}

/**
 * @param {string} token
 * @returns {{ raw: string, kilobytes: number }}
 */
export function parseSizeToken(token) {
  const trimmed = token.trim();
  if (/^N\/A\b/i.test(trimmed)) {
    throw new Error(`Home (/) First Load JS is unavailable: ${trimmed}`);
  }
  const match = trimmed.match(/^((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(B|kB|MB|GB)$/i);
  if (!match) {
    throw new Error(`Could not parse Home (/) First Load JS size: ${trimmed}`);
  }
  const amount = Number(match[1].replaceAll(",", ""));
  const unit = match[2];
  if (!Number.isFinite(amount) || !unit) {
    throw new Error(`Could not parse Home (/) First Load JS size: ${trimmed}`);
  }
  return {
    raw: `${match[1]} ${unit}`,
    kilobytes: sizeToKilobytes(amount, unit),
  };
}

/**
 * Read Home (`/`) First Load JS from a Next.js build log.
 * The home route is the exact `/` row, not `/about` or `/[locale]`.
 * The last size token on that row is First Load JS; a missing or N/A value is rejected
 * instead of falling back to the route Size column.
 * @param {string} buildOutput
 */
export function parseHomeFirstLoadJs(buildOutput) {
  const line = buildOutput.split(/\r?\n/).find((entry) => HOME_ROUTE_LINE.test(entry));
  if (!line) {
    throw new Error("Could not find Home (`/`) First Load JS in the Next.js build output.");
  }
  const sizes = [...line.matchAll(SIZE_TOKEN)].map((match) => match[1]);
  if (sizes.length < 2) {
    throw new Error(`Could not parse Home (/) First Load JS from: ${line}`);
  }
  return parseSizeToken(sizes.at(-1) ?? "");
}

/**
 * @param {string} buildOutput
 * @param {number} [limitKb]
 */
export function homeFirstLoadJsExceedsLimit(
  buildOutput,
  limitKb = HOME_FIRST_LOAD_JS_LIMIT_KB,
) {
  return parseHomeFirstLoadJs(buildOutput).kilobytes > limitKb;
}
