import type { NextConfig } from "next";

// This app is a JSON API only. Angular (../frontend) renders every page.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
};

export default nextConfig;
