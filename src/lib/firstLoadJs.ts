/** Home (`/`) First Load JS budget used by `npm run verify`. */
export const HOME_FIRST_LOAD_JS_LIMIT_KB = 116;

/** Next.js version this budget was measured against. */
export const REQUIRED_NEXT_VERSION = "15.5.29";

const HOME_ROUTE_LINE = /[○●]\s+\/\s{2,}/;
const SIZE_TOKEN = /(\d+(?:\.\d+)?)\s*(B|kB)\b/g;

export type FirstLoadJsSize = {
  raw: string;
  kilobytes: number;
};

/** Convert a Next.js size token such as `128 B` or `116 kB` into kilobytes. */
export function sizeToKilobytes(value: number, unit: string): number {
  if (unit === "B") return value / 1024;
  if (unit === "kB") return value;
  throw new Error(`Unsupported Next.js size unit: ${unit}`);
}

/**
 * Read Home (`/`) First Load JS from a Next.js build log.
 * The home route is the exact `/` row, not `/about` or `/[locale]`.
 */
export function parseHomeFirstLoadJs(buildOutput: string): FirstLoadJsSize {
  const line = buildOutput.split(/\r?\n/).find((entry) => HOME_ROUTE_LINE.test(entry));
  if (!line) {
    throw new Error("Could not find Home (`/`) First Load JS in the Next.js build output.");
  }
  const sizes = [...line.matchAll(SIZE_TOKEN)];
  const firstLoad = sizes.at(-1);
  const amount = Number(firstLoad?.[1]);
  const unit = firstLoad?.[2];
  if (!firstLoad || !Number.isFinite(amount) || !unit) {
    throw new Error(`Could not parse Home (/) First Load JS from: ${line}`);
  }
  return {
    raw: `${firstLoad[1]} ${unit}`,
    kilobytes: sizeToKilobytes(amount, unit),
  };
}

export function homeFirstLoadJsExceedsLimit(
  buildOutput: string,
  limitKb = HOME_FIRST_LOAD_JS_LIMIT_KB,
): boolean {
  return parseHomeFirstLoadJs(buildOutput).kilobytes > limitKb;
}
