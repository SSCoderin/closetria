import type { NextConfig } from "next";

/* Sent with every response. The content security policy is in proxy.ts,
   because it needs a new random value for each page. */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

/* cacheComponents and partialPrefetching stay off: they prebuild page shells,
   which can't carry the per-request value the content security policy needs. */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [85] }, // the default, 75, softens fabric detail
  experimental: {
    agentFeedback: true,
    proxyClientMaxBodySize: "11mb", // a little over maxPhotoBytes in lib/photos.ts
  },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
