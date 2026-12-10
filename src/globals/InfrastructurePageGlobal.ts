import type { GlobalConfig } from 'payload'
import { createGlobalRevalidateHook } from '../lib/cacheInvalidation'

export const InfrastructurePageGlobal: GlobalConfig = {
  slug: 'infrastructure-page',
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [createGlobalRevalidateHook('infrastructure-page')],
  },
  fields: [
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'indexNumber', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'category', type: 'text' },
        { name: 'subheading', type: 'textarea' },
        { name: 'heroImage', type: 'upload', relationTo: 'media' },
        { name: 'heroImageUrl', type: 'text' },
      ],
    },
    // Key named 'industries' to match the mock data shape (infrastructure_mock.json uses 'industries' key)
    {
      name: 'industries',
      type: 'array',
      fields: [
        { name: 'id', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'subtitle', type: 'text' },
        { name: 'specs', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'imageUrl', type: 'text' },
        {
          name: 'images',
          type: 'array',
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media' },
            { name: 'imageUrl', type: 'text' },
          ],
          admin: {
            description: 'Add multiple images for this facility. When multiple images are provided, navigation arrows appear on the card.',
          },
        },
      ],
    },
  ],
}
