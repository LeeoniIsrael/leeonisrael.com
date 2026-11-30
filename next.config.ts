import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  devIndicators: false,
  async rewrites() {
    return [{ source: "/statecheck", destination: "/statecheck/index.html" }];
  },
};
export default nextConfig;
