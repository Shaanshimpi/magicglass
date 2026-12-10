import type { GlobalConfig } from 'payload'
import { createGlobalRevalidateHook } from '../lib/cacheInvalidation'

export const QuoteDrawerGlobal: GlobalConfig = {
  slug: 'quote-drawer',
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [createGlobalRevalidateHook('quote-drawer')],
  },
  fields: [
    {
      name: 'projectCategories',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text' },
      ],
    },
    {
      name: 'glassTypes',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text' },
      ],
    },
    { name: 'cadDropzoneText', type: 'text' },
    { name: 'submissionNotice', type: 'text' },
  ],
}
