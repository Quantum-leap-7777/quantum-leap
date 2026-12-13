import routeList from "./routes.json";

/**
 * Site-wide constants shared by pages, metadata, and tests.
 *
 * SITE_URL is only used where absolute URLs are required (sitemap, robots,
 * JSON-LD). It is configurable at build time via NEXT_PUBLIC_SITE_URL and
 * falls back to a clearly-fake placeholder so a build without configuration
 * still succeeds and the placeholder is easy to spot. `scripts/generate-static-meta.mjs`
 * uses the same default when it writes public/robots.txt and public/sitemap.xml.
 */
export const DEFAULT_SITE_URL = "https://quantum-safe-switch.example";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
).replace(/\/+$/, "");

/** Every static page route, with trailing slashes (`trailingSlash: true`). */
export const ROUTES: readonly string[] = routeList;
