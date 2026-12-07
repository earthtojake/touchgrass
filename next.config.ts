import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: the site is served as static files (see wrangler.jsonc).
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
