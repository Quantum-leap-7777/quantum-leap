import type { Messages } from "./messages/en";

/** Replace strings by dotted path. Missing paths stay English and fail the parity test. */
export function localize(
  source: Messages,
  dict: Record<string, string>,
): Messages {
  return mapValue(source, "", dict) as Messages;
}

function mapValue(
  value: unknown,
  path: string,
  dict: Record<string, string>,
): unknown {
  if (typeof value === "string") {
    return Object.prototype.hasOwnProperty.call(dict, path) ? dict[path] : value;
  }
  if (Array.isArray(value)) {
    return value.map((item, index) =>
      mapValue(item, `${path}[${index}]`, dict),
    );
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      const next = path ? `${path}.${key}` : key;
      out[key] = mapValue(child, next, dict);
    }
    return out;
  }
  return value;
}

export function stringPaths(value: unknown, path = ""): string[] {
  if (typeof value === "string") return [path];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      stringPaths(item, `${path}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      stringPaths(child, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

export function sameMessageShape(
  source: unknown,
  other: unknown,
  path = "",
): string[] {
  const errors: string[] = [];
  if (typeof source === "string") {
    if (typeof other !== "string") errors.push(`${path} is not a string`);
    else if (other.trim() === "") errors.push(`${path} is empty`);
    return errors;
  }
  if (Array.isArray(source) || Array.isArray(other)) {
    if (!Array.isArray(source) || !Array.isArray(other)) {
      errors.push(`${path} array mismatch`);
      return errors;
    }
    if (source.length !== other.length) {
      errors.push(
        `${path} length ${source.length} vs ${other.length}`,
      );
    }
    const count = Math.min(source.length, other.length);
    for (let index = 0; index < count; index += 1) {
      errors.push(
        ...sameMessageShape(source[index], other[index], `${path}[${index}]`),
      );
    }
    return errors;
  }
  if (isRecord(source) || isRecord(other)) {
    if (!isRecord(source) || !isRecord(other)) {
      errors.push(`${path} object mismatch`);
      return errors;
    }
    const sourceKeys = Object.keys(source).sort();
    const otherKeys = Object.keys(other).sort();
    if (sourceKeys.join("|") !== otherKeys.join("|")) {
      errors.push(`${path} keys ${sourceKeys} vs ${otherKeys}`);
    }
    for (const key of sourceKeys) {
      if (!(key in other)) continue;
      const next = path ? `${path}.${key}` : key;
      errors.push(...sameMessageShape(source[key], other[key], next));
    }
    return errors;
  }
  if (typeof source !== typeof other) errors.push(`${path} type mismatch`);
  return errors;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
