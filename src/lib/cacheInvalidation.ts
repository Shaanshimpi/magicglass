export const CMS_TAGS = {
  ALL: 'cms:all',
  HEADER: 'cms:header',
  FOOTER: 'cms:footer',
  QUOTE_DRAWER: 'cms:quote-drawer',
  HOME: 'cms:home',
  TRUST_BANNER: 'cms:trust-banner',
  ABOUT: 'cms:about',
  PRODUCTS_PAGE: 'cms:products-page',
  PRODUCTS: 'cms:products',
  PROJECTS_PAGE: 'cms:projects-page',
  PROJECTS: 'cms:projects',
  INDUSTRY_SOLUTION: 'cms:industry-solution',
  INFRASTRUCTURE: 'cms:infrastructure',
  CONTACT_US: 'cms:contact-us',
} as const

/**
 * Safely invalidates Next.js cache tags and route paths.
 * Safe no-op when executed outside Next.js server request context (e.g. CLI seed scripts).
 */
export async function invalidateCmsCache(
  tags: string[],
  paths: Array<string | { path: string; type?: 'layout' | 'page' }> = []
): Promise<void> {
  try {
    const { revalidateTag, revalidatePath } = await import('next/cache')
    for (const tag of new Set(tags)) {
      revalidateTag(tag, { expire: 0 })
    }
    for (const entry of paths) {
      if (typeof entry === 'string') {
        revalidatePath(entry)
      } else {
        revalidatePath(entry.path, entry.type)
      }
    }
  } catch {
    // Ignore outside Next.js request lifecycle (seed scripts, tests)
  }
}

/**
 * Maps a Payload collection/global slug to all cache tags and paths that should be purged on edit.
 */
export function getInvalidationTargetsForSlug(
  slug: string,
  itemSlug?: string
): {
  tags: string[]
  paths: Array<string | { path: string; type?: 'layout' | 'page' }>
} {
  switch (slug) {
    case 'header':
      return {
        tags: [CMS_TAGS.HEADER],
        paths: [{ path: '/', type: 'layout' }],
      }
    case 'footer':
      return {
        tags: [CMS_TAGS.FOOTER],
        paths: [{ path: '/', type: 'layout' }],
      }
    case 'quote-drawer':
      return {
        tags: [CMS_TAGS.QUOTE_DRAWER],
        paths: [{ path: '/', type: 'layout' }],
      }
    case 'home-page':
      return {
        tags: [CMS_TAGS.HOME, CMS_TAGS.TRUST_BANNER],
        paths: ['/', '/projects'],
      }
    case 'about-page':
      return {
        tags: [CMS_TAGS.ABOUT],
        paths: ['/about'],
      }
    case 'products-page':
      return {
        tags: [CMS_TAGS.PRODUCTS_PAGE],
        paths: ['/products'],
      }
    case 'projects-page':
      return {
        tags: [CMS_TAGS.PROJECTS_PAGE],
        paths: ['/projects'],
      }
    case 'industry-solution-page':
      return {
        tags: [CMS_TAGS.INDUSTRY_SOLUTION],
        paths: ['/industry-solution'],
      }
    case 'infrastructure-page':
      return {
        tags: [CMS_TAGS.INFRASTRUCTURE],
        paths: ['/infrastructure'],
      }
    case 'contact-us-page':
      return {
        tags: [CMS_TAGS.CONTACT_US],
        paths: ['/contact-us'],
      }
    case 'products':
      return {
        tags: [
          CMS_TAGS.PRODUCTS,
          CMS_TAGS.PRODUCTS_PAGE,
          ...(itemSlug ? [`cms:product:${itemSlug}`] : []),
        ],
        paths: [
          '/products',
          '/toughened-glass',
          { path: '/products/[id]', type: 'page' },
          ...(itemSlug ? [`/products/${itemSlug}`] : []),
        ],
      }
    case 'projects':
      return {
        tags: [CMS_TAGS.PROJECTS, CMS_TAGS.PROJECTS_PAGE],
        paths: [
          '/projects',
          { path: '/projects/[slug]', type: 'page' },
          { path: '/products/[id]', type: 'page' },
          ...(itemSlug ? [`/projects/${itemSlug}`] : []),
        ],
      }
    case 'media':
      return {
        tags: [CMS_TAGS.ALL],
        paths: [{ path: '/', type: 'layout' }],
      }
    default:
      return { tags: [CMS_TAGS.ALL], paths: ['/'] }
  }
}

export function createGlobalRevalidateHook(slug: string) {
  return async ({ doc }: { doc: any }) => {
    const { tags, paths } = getInvalidationTargetsForSlug(slug)
    await invalidateCmsCache(tags, paths)
    return doc
  }
}

export function createCollectionRevalidateHooks(slug: string) {
  return {
    afterChange: [
      async ({ doc }: { doc: any }) => {
        const itemSlug = typeof doc?.slug === 'string' ? doc.slug : undefined
        const { tags, paths } = getInvalidationTargetsForSlug(slug, itemSlug)
        await invalidateCmsCache(tags, paths)
        return doc
      },
    ],
    afterDelete: [
      async ({ doc }: { doc: any }) => {
        const itemSlug = typeof doc?.slug === 'string' ? doc.slug : undefined
        const { tags, paths } = getInvalidationTargetsForSlug(slug, itemSlug)
        await invalidateCmsCache(tags, paths)
        return doc
      },
    ],
  }
}
