import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Parent folder has a stray package-lock.json; Next otherwise picks the wrong root and Turbopack can mis-resolve routes.
const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: appDir,
  },
};

export default nextConfig;
