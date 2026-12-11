'use client'

import manifestData from './webpManifest.json'

type ManifestEntry = {
  full: string
  w800?: string
}

const manifest = manifestData as Record<string, ManifestEntry>

/**
 * Custom Next.js Image loader that serves pre-generated responsive WebP / w800 WebP
 * variants directly from Cloudflare R2 and Vercel Static Edge without hitting /_next/image.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string
  width: number
  quality?: number
}): string {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) {
    return src
  }

  const sepIdx = src.search(/[?#]/)
  const cleanUrl = sepIdx >= 0 ? src.slice(0, sepIdx) : src
  const suffix = sepIdx >= 0 ? src.slice(sepIdx) : ''

  if (cleanUrl.toLowerCase().endsWith('.svg')) {
    return src
  }

  const entry = manifest[cleanUrl]
  if (entry) {
    const resolved = width <= 828 && entry.w800 ? entry.w800 : entry.full
    return suffix ? `${resolved}${suffix}` : resolved
  }

  // Future uploads created via /api/media with -wopt- marker include a -w800.webp sibling in R2
  if (
    width <= 828 &&
    cleanUrl.includes('-wopt-') &&
    cleanUrl.toLowerCase().endsWith('.webp')
  ) {
    const w800Url = cleanUrl.replace(/\.webp$/i, '-w800.webp')
    return suffix ? `${w800Url}${suffix}` : w800Url
  }

  return src
}
