/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  
  async headers() {
    return [
      {
        source: '/api/download',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
          {
            key: 'Content-Disposition',
            value: 'attachment',
          },
        ],
      },
      {
        source: '/api/download-status',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ]
  },

 /* api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
    responseLimit: false,
  },*/

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
        pathname: '/vi/**',
      },
    ],
    unoptimized: true, // Added unoptimized option
  },

  typescript: {
    ignoreBuildErrors: true, // Added ignoreBuildErrors option
  },
}

export default nextConfig
