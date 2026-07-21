const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: false,
})

/** @type {import("next").NextConfig} */
const nextConfig = {
  basePath:
    '' === process.env.NEXT_PUBLIC_PATH
      ? undefined
      : '/' + process.env.NEXT_PUBLIC_PATH,
  reactStrictMode: false, // se desactiva porque React 18 renderiza y llama useEffect 2 veces 🤷‍♂️
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
    dirs: ['src', 'stories', 'test'],
  },
  webpack: (config, context) => {
    if (!context.isServer) {
      config.resolve.fallback.child_process = false
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }

    return config
  },
  outputFileTracingRoot: require('path').join(__dirname, '..'),
  output: 'standalone',
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_IMAGES_DOMAIN
      ? process.env.NEXT_PUBLIC_IMAGES_DOMAIN.split(',').map((domain) => ({
          protocol: domain === 'localhost' ? 'http' : 'https',
          hostname: domain,
          pathname: '**',
        }))
      : [
          {
            protocol: 'http',
            hostname: 'localhost',
            pathname: '**',
          },
        ],
  },
  transpilePackages: ['@mui/x-data-grid', '@mui/material'],
  turbopack: {
    resolveAlias: {
      child_process: './src/utils/empty.js',
      fs: './src/utils/empty.js',
      net: './src/utils/empty.js',
      tls: './src/utils/empty.js',
    },
  },
}

module.exports = withBundleAnalyzer(nextConfig)
