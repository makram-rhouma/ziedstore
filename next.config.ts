import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "bwip-js"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "nurxmccrllrqmcukgwls.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
