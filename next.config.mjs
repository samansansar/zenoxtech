/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['swr'],
  experimental: {
    optimizeCss: true,
  },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'venturekartapi.walkershive.com.np',
      },
    ],
  },
};

export default nextConfig;