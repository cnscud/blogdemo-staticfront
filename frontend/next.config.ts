import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/admin/:path*',
        destination: 'http://localhost:8080/api/admin/:path*',
      },
      {
        source: '/api/public/:path*',
        destination: 'http://localhost:8080/api/public/:path*',
      },
    ];
  },
};

export default nextConfig;
