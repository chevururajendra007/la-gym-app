import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  outputFileTracingIncludes: {
    "/*": ["./prisma/demo.db", "./prisma/generated/sqlite/**/*"],
  },
};

export default nextConfig;
