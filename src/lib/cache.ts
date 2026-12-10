import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import {
  CMS_TAGS,
  invalidateCmsCache,
  getInvalidationTargetsForSlug,
} from './cacheInvalidation'

export { CMS_TAGS, invalidateCmsCache, getInvalidationTargetsForSlug }

/**
 * Default ISR / Data Cache revalidation window (1 hour).
 * On-demand updates from the Dashboard (/api/cms/update) or Payload Admin hooks
 * immediately expire affected tags via `revalidateTag(..., { expire: 0 })`.
 */
export const CMS_REVALIDATE_SECONDS = 3600

/**
 * Wraps an async CMS loader with both Next.js cross-request Data Cache (`unstable_cache`)
 * and per-request deduplication (`React.cache`).
 * Falls back cleanly to uncached execution if invoked outside Next.js incrementalCache
 * (e.g. standalone scripts or Vitest).
 */
export function cachedCmsQuery<TArgs extends unknown[], TResult>(
  fetcher: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  tags: string[],
  revalidate: number = CMS_REVALIDATE_SECONDS
): (...args: TArgs) => Promise<TResult> {
  const nextCached = unstable_cache(fetcher, keyParts, {
    revalidate,
    tags: Array.from(new Set([CMS_TAGS.ALL, ...tags])),
  })

  return cache(async (...args: TArgs): Promise<TResult> => {
    try {
      return await nextCached(...args)
    } catch (err: any) {
      if (
        typeof err?.message === 'string' &&
        err.message.includes('incrementalCache missing')
      ) {
        return fetcher(...args)
      }
      throw err
    }
  })
}
