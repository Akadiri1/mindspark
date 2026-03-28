import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow base64 images (profile pictures stored as data URLs)
  images: {
    remotePatterns: [],
  },
  // Ensure Prisma works in serverless
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
};

export default nextConfig;
