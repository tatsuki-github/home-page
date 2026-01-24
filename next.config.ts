import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'fabpro.jp',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'fabpro.jp',
        pathname: '/wp-content/uploads/**',
      },
    ],
  },
};

export default nextConfig;
