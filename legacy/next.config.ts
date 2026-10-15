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
      {
        protocol: 'https',
        hostname: '*.blob.core.windows.net',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/posts/221001',
        destination: '/posts/22_10_01',
        permanent: true,
      },
      {
        source: '/article',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/stadium',
        destination: '/runspot/stadium',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
