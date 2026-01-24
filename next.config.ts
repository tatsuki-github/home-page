import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone', // Azure Static Web Apps用にstandalone機能を有効化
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
