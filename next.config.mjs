/** @type {import('next').NextConfig} */
const nextConfig = {
  // Unggahan foto kegiatan lebih besar dari batas bawaan 1 MB
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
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
