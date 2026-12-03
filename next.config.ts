import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Mengaktifkan forbidden() / unauthorized() untuk halaman yang dibatasi role.
    authInterrupts: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Semua request ke /api/* diteruskan ke backend Express.
  // Browser hanya bicara dengan origin frontend, jadi cookie login (httpOnly)
  // tersimpan di domain frontend dan ikut terkirim tanpa masalah CORS.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
