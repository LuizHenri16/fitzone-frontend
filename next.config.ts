import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: ['192.168.3.12:3000', 'http://192.168.3.12:3000'],
};

export default nextConfig;
