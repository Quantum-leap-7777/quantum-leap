/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pure static export: the app has no server component and can be hosted on
  // any static/edge platform (GitHub Pages, Cloudflare Pages, Netlify, ...).
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
