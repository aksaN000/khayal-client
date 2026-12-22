import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // the service worker must never be served from a cache, or a fixed version could take days to reach phones
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
  },
  async redirects() {
    return [
      { source: "/dashboard/user/wishlist", destination: "/dashboard/user/saved", permanent: true },
      // studio invitations live on the Studios page; older notifications link here
      { source: "/dashboard/invites", destination: "/dashboard/studios", permanent: false },
    ];
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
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
