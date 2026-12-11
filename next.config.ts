import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['react-icons', 'gsap'],
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/imageLoader.ts',
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85, 90],
    minimumCacheTTL: 31536000,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'magicglass.co.in',
      },
      {
        protocol: 'https',
        hostname: 'www.magicglass.co.in',
      },
      {
        protocol: 'https',
        hostname: 'media.magicglass.co.in',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'a.storyblok.com',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/contact',
        destination: '/contact-us',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/images/products/details/FURNITURE.png',
        destination: '/images/products/details/furniture.png',
      },
      {
        source: '/images/products/details/HIGH-RISE-BUILDINGS.png',
        destination: '/images/products/details/high-rise-buildings.png',
      },
      {
        source: '/images/products/details/FACADES-REFLECTIVE-GLASS.png',
        destination: '/images/products/details/facades-reflective.png',
      },
      {
        source: '/images/products/details/INTERIOR-DECOR.png',
        destination: '/images/products/details/interiors.png',
      },
      {
        source: '/images/products/details/INTERIOR-DECOR-1.png',
        destination: '/images/products/details/interiors.png',
      },
      {
        source: '/images/products/details/OVERHEAD-SPACES-1.png',
        destination: '/images/apps/overhead-spaces.png',
      },
      {
        source: '/images/products/details/RAILINGS-STAIRCASE-AND-PARTITIONS-2.png',
        destination: '/images/products/details/railings-staircase-partitions.png',
      },
      {
        source: '/images/projects/soliatre-business-hub.jpg',
        destination: '/images/projects/solitaire-business-hub.jpg',
      },
      {
        source: '/wp-content/uploads/2025/04/Manik-Kodre.png',
        destination: '/images/about/manik-kodre.png',
      },
      {
        source: '/wp-content/uploads/2025/04/manik-kodre.png',
        destination: '/images/about/manik-kodre.png',
      },
      {
        source: '/wp-content/uploads/2025/04/Anup-Kodre.png',
        destination: '/images/about/anup-kodre.png',
      },
      {
        source: '/wp-content/uploads/2025/04/anup-kodre.png',
        destination: '/images/about/anup-kodre.png',
      },
      {
        source: '/wp-content/uploads/2025/04/Nitish-Kodre.png',
        destination: '/images/about/nitish-kodre.png',
      },
      {
        source: '/wp-content/uploads/2025/04/nitish-kodre.png',
        destination: '/images/about/nitish-kodre.png',
      },
      {
        source: '/wp-content/uploads/2023/11/Banner-2.png',
        destination: '/images/contact/banner-2.png',
      },
      {
        source: '/wp-content/uploads/2023/11/banner-2.png',
        destination: '/images/contact/banner-2.png',
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
