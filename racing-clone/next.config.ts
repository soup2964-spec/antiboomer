import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Parent folder has a stray package-lock.json; Next otherwise picks the wrong root and Turbopack can mis-resolve routes.
const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: appDir,
  },
  // Tree-shake barrel imports (smaller bundles, faster dev + cold start)
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/logo.png", permanent: true },
      { source: "/dashboard/resources", destination: "/dashboard/automations", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
