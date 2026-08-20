import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.29.147', 'localhost', '127.0.0.1', '0.0.0.0', '::1', '.loca.lt'],
};

export default nextConfig;
