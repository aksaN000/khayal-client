import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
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
