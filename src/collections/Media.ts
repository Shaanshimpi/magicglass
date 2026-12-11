import type { CollectionConfig } from 'payload'
import { createCollectionRevalidateHooks } from '../lib/cacheInvalidation'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  hooks: createCollectionRevalidateHooks('media'),
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    resizeOptions: {
      width: 1600,
      withoutEnlargement: true,
    },
    formatOptions: {
      format: 'webp',
      options: {
        quality: 80,
      },
    },
  },
}
