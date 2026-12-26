import { describe, expect, it, vi } from "vitest";
import { staleAssetBootScript } from "./staleAssetBoot";
import {
  STALE_ASSET_RELOAD_KEY,
  isStaleAssetError,
  reloadOnceForStaleAsset,
} from "./staleAssetError";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
    data,
  };
}

describe("stale asset error recovery", () => {
  it("recognizes chunk and module load failures from a stale tab", () => {
    expect(isStaleAssetError({ name: "ChunkLoadError", message: "Loading chunk 12 failed." })).toBe(
      true,
    );
    expect(isStaleAssetError({ name: "Error", message: "Loading chunk app/page failed." })).toBe(
      true,
    );
    expect(isStaleAssetError({ name: "Error", message: "Loading CSS chunk 7 failed." })).toBe(
      true,
    );
    expect(
      isStaleAssetError({
        name: "TypeError",
        message: "Failed to fetch dynamically imported module: /_next/static/chunks/app.js",
      }),
    ).toBe(true);
    expect(
      isStaleAssetError({
        name: "TypeError",
        message: "Importing a module script failed.",
      }),
    ).toBe(true);
    expect(isStaleAssetError({ name: "Error", message: "Cannot read properties of null" })).toBe(
      false,
    );
    expect(isStaleAssetError(null)).toBe(false);
  });

  it("reloads once and then leaves the calm card in place", () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    const error = { name: "ChunkLoadError", message: "Loading chunk 4 failed." };

    expect(reloadOnceForStaleAsset(error, { storage, reload })).toBe(true);
    expect(storage.data[STALE_ASSET_RELOAD_KEY]).toBe("1");
    expect(reload).toHaveBeenCalledTimes(1);

    expect(reloadOnceForStaleAsset(error, { storage, reload })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not reload when sessionStorage is blocked", () => {
    const reload = vi.fn();
    const storage = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    };

    expect(
      reloadOnceForStaleAsset(
        { name: "ChunkLoadError", message: "Loading chunk 1 failed." },
        { storage, reload },
      ),
    ).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it("does not reload for an ordinary client error", () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    expect(
      reloadOnceForStaleAsset(
        { name: "Error", message: "Something unexpected happened." },
        { storage, reload },
      ),
    ).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(storage.data[STALE_ASSET_RELOAD_KEY]).toBeUndefined();
  });

  it("boots a capture listener that reloads once for a missing Next script", () => {
    const script = staleAssetBootScript();
    expect(script).toContain("sessionStorage");
    expect(script).toContain("ChunkLoadError");
    expect(script).toContain("Loading chunk");
    expect(script).toContain("Loading CSS chunk");
    expect(script).toContain("Failed to fetch dynamically imported module");
    expect(script).toContain("Importing a module script failed");
    expect(script).toContain("/_next/static/");
    expect(script).toContain("unhandledrejection");
    expect(script).toContain(STALE_ASSET_RELOAD_KEY);
    expect(script).not.toContain("fetch(");
  });
});
