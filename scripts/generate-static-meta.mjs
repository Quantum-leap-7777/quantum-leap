/**
 * Writes public/robots.txt and public/sitemap.xml from the route list and
 * NEXT_PUBLIC_SITE_URL. Runs before `next build` (and before tests) so the
 * static export always matches the configured site URL. With the variable
 * unset, URLs use the documented placeholder host.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SITE_URL = "https://quantum-safe-switch.example";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(
  /\/+$/,
  "",
);
const routes = JSON.parse(
  readFileSync(join(root, "src/lib/routes.json"), "utf8"),
);

const robots = `# Quantum-Safe Switch — static site, no tracking, no accounts.
# Agent index: /llms.txt
# Full context for agents: /llms-full.txt
# Machine-readable check spec: /agent-spec.json and /.well-known/agent.json
# Absolute URLs below use NEXT_PUBLIC_SITE_URL. When that variable is unset,
# the placeholder host ${DEFAULT_SITE_URL} is used (see .env.example).

User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

const urls = routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route}</loc>
  </url>`,
  )
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

writeFileSync(join(root, "public/robots.txt"), robots);
writeFileSync(join(root, "public/sitemap.xml"), sitemap);
