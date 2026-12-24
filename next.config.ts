import type { NextConfig } from "next";
import { LANDING_ONLY } from "./lib/landing-only";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@prisma/client", "prisma"],
  experimental: {
    // Limit workers to 1 to prevent OOM errors on page collection phase
    cpus: 1,
  },
  async redirects() {
    if (!LANDING_ONLY) return [];
    return [
      {
        source: "/:section(login|register|student|admin|demo|api)/:rest*",
        destination: "/",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  }
};


export default nextConfig;
