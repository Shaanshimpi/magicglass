import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'

const UPLOAD_REL_KEYS = new Set([
  'image',
  'heroImage',
  'facilityImage',
  'bgImage',
  'logo',
  'featuredImage',
  'portrait',
  'avatar',
])

// Helper to sanitize collection data before updating or inserting into Payload CMS
function sanitizeCollectionData(item: any): any {
  if (!item || typeof item !== 'object') return item
  const clean = { ...item }
  delete clean.id
  delete clean.createdAt
  delete clean.updatedAt

  // Convert populated upload relation objects to ID or null
  for (const key of UPLOAD_REL_KEYS) {
    if (clean[key] !== undefined) {
      if (clean[key] && typeof clean[key] === 'object') {
        clean[key] = clean[key].id || null
      } else if (typeof clean[key] === 'string' && isNaN(Number(clean[key]))) {
        // If someone passed a string URL directly in the upload relation field, clear it
        clean[key] = null
      }
    }
  }

  return clean
}

// Helper to sanitize global data recursively (preserving nested array item `id` text fields)
function sanitizeGlobalData(value: any, isRoot = true): any {
  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeGlobalData(entry, false))
  }
  if (!value || typeof value !== 'object') return value

  const clean: Record<string, any> = {}
  for (const [key, val] of Object.entries(value)) {
    if (isRoot && (key === 'id' || key === 'globalType' || key === 'createdAt' || key === 'updatedAt')) {
      continue
    }
    if (UPLOAD_REL_KEYS.has(key)) {
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        clean[key] = (val as any).id || null
      } else if (typeof val === 'string' && isNaN(Number(val))) {
        clean[key] = null
      } else {
        clean[key] = val
      }
    } else {
      clean[key] = sanitizeGlobalData(val, false)
    }
  }
  return clean
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const action = body.action || 'update'
    const resolvedType = body.type || body.cmsType || 'global'
    const resolvedSlug = body.slug || body.cmsSlug
    const resolvedItemSlug = body.itemSlug || body.id
    const data = body.data
    const id = body.id
    const pathToRevalidate = body.pathToRevalidate

    if (!resolvedSlug) {
      return NextResponse.json({ success: false, error: 'Missing slug' }, { status: 400 })
    }

    const payload = await getPayload({ config: configPromise })
    let resultRecord: any = null

    if (action === 'delete') {
      if (resolvedType !== 'collection') {
        return NextResponse.json({ success: false, error: 'Only collection documents can be deleted' }, { status: 400 })
      }
      let targetId = id
      if (!targetId && resolvedItemSlug) {
        const found = await payload.find({
          collection: resolvedSlug as any,
          where: { slug: { equals: resolvedItemSlug } },
          limit: 1,
        })
        if (found.docs.length > 0) {
          targetId = found.docs[0].id
        }
      }
      if (!targetId) {
        return NextResponse.json({ success: false, error: 'Document id or itemSlug required for deletion' }, { status: 400 })
      }
      await payload.delete({
        collection: resolvedSlug as any,
        id: targetId,
      })
      resultRecord = { deleted: true, id: targetId }
    } else if (action === 'reorder') {
      // High-performance reordering for collections (e.g. project sequencing)
      const orderList = body.orderList as Array<{ slug?: string; id?: any; order: number }>
      if (!Array.isArray(orderList) || !resolvedSlug) {
        return NextResponse.json({ success: false, error: 'Missing orderList or slug for reordering' }, { status: 400 })
      }

      const allExisting = await payload.find({
        collection: resolvedSlug as any,
        limit: 500,
      })
      const existingMap = new Map<string, any>()
      for (const doc of allExisting.docs) {
        if (doc.slug) existingMap.set(doc.slug, doc)
        if (doc.id) existingMap.set(String(doc.id), doc)
      }

      const updatePromises = orderList.map(async (entry) => {
        const doc = (entry.slug ? existingMap.get(entry.slug) : null) || (entry.id ? existingMap.get(String(entry.id)) : null)
        if (!doc) return null
        if (doc.order === entry.order) return doc
        return payload.update({
          collection: resolvedSlug as any,
          id: doc.id,
          data: { order: entry.order },
        })
      })

      const reorderedDocs = (await Promise.all(updatePromises)).filter(Boolean)
      resultRecord = { reordered: true, count: reorderedDocs.length }
    } else if (action === 'create') {
      if (resolvedType !== 'collection' || !data) {
        return NextResponse.json({ success: false, error: 'Creating requires a collection type and valid data' }, { status: 400 })
      }
      resultRecord = await payload.create({
        collection: resolvedSlug as any,
        data,
      })
    } else {
      // Default: Update Global or Collection document
      if (!data) {
        return NextResponse.json({ success: false, error: 'Missing data for update' }, { status: 400 })
      }

      if (resolvedType === 'global') {
        resultRecord = await payload.updateGlobal({
          slug: resolvedSlug as any,
          data: sanitizeGlobalData(data),
        })
      } else if (resolvedType === 'collection') {
        if (Array.isArray(data)) {
          // Optimized batch update array of collection items (e.g. projects list)
          const allExisting = await payload.find({
            collection: resolvedSlug as any,
            limit: 500,
          })
          const existingMap = new Map<string, any>()
          for (const doc of allExisting.docs) {
            if (doc.slug) existingMap.set(doc.slug, doc)
          }

          const updatePromises = data.map(async (item) => {
            const itemSlugVal = item.slug
            if (!itemSlugVal) return null
            const existing = existingMap.get(itemSlugVal)
            const sanitizedItem = sanitizeCollectionData(item)

            if (existing) {
              return payload.update({
                collection: resolvedSlug as any,
                id: existing.id,
                data: sanitizedItem,
              })
            } else {
              return payload.create({
                collection: resolvedSlug as any,
                data: {
                  ...sanitizedItem,
                  slug: itemSlugVal,
                },
              })
            }
          })

          const updatedItems = (await Promise.all(updatePromises)).filter(Boolean)
          resultRecord = updatedItems
        } else {
          const sanitized = sanitizeCollectionData(data)
          let targetId: any = null

          // Prioritize lookup by unique slug if available
          if (resolvedItemSlug) {
            const found = await payload.find({
              collection: resolvedSlug as any,
              where: { slug: { equals: resolvedItemSlug } },
              limit: 1,
            })
            if (found.docs.length > 0) {
              targetId = found.docs[0].id
            }
          }

          // If not found by slug, fallback to numeric id if valid
          if (!targetId) {
            const rawId = id || data.id
            if (typeof rawId === 'number' || (typeof rawId === 'string' && /^\d+$/.test(rawId))) {
              targetId = Number(rawId)
            }
          }

          if (targetId) {
            resultRecord = await payload.update({
              collection: resolvedSlug as any,
              id: targetId,
              data: sanitized,
            })
          } else if (resolvedItemSlug || data.slug) {
            // Document doesn't exist in DB yet (e.g. from mock fallback) - upsert by creating it!
            resultRecord = await payload.create({
              collection: resolvedSlug as any,
              data: {
                ...sanitized,
                slug: resolvedItemSlug || data.slug,
              },
            })
          } else {
            return NextResponse.json(
              { success: false, error: 'Collection update requires document id or valid itemSlug' },
              { status: 400 }
            )
          }
        }
      } else {
        return NextResponse.json({ success: false, error: 'Invalid update type' }, { status: 400 })
      }
    }

    if (resolvedType === 'collection' && resolvedSlug === 'projects') {
      try {
        const heroFeaturedDocs = await payload.find({
          collection: 'projects',
          where: { heroFeatured: { equals: true } },
          sort: 'order',
          limit: 100,
        })
        const currentProjectsGlobal: any = await payload.findGlobal({
          slug: 'projects-page',
          depth: 0,
        })
        await payload.updateGlobal({
          slug: 'projects-page',
          data: {
            hero: {
              ...(currentProjectsGlobal?.hero || {}),
              featuredProjects: heroFeaturedDocs.docs.map((p: any) => p.id),
            },
          },
        })
      } catch (syncErr) {
        console.warn('Failed to sync projects-page hero.featuredProjects:', syncErr)
      }
    }

    if (pathToRevalidate) {
      try {
        revalidatePath(pathToRevalidate)
      } catch (err) {
        console.warn('Revalidation warning:', err)
      }
    }

    if (resolvedType === 'collection' && resolvedSlug === 'projects') {
      try {
        revalidatePath('/projects')
        revalidatePath('/projects/[slug]', 'page')
        const updatedSlug = resultRecord?.slug || resolvedItemSlug
        if (updatedSlug) {
          revalidatePath(`/projects/${updatedSlug}`)
        }
      } catch (err) {
        console.warn('Project detail revalidation warning:', err)
      }
    }

    return NextResponse.json({ success: true, data: resultRecord })
  } catch (error: any) {
    console.error('Error in /api/cms/update:', error)
    return NextResponse.json({ success: false, error: error.message || 'Server error' }, { status: 500 })
  }
}
