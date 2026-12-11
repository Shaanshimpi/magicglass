import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const localOnly = process.argv.includes('--local-only')
const manifestPath = path.resolve('src/lib/webpManifest.json')

function walk(dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...walk(p))
    else if (/\.(png|jpe?g|webp)$/i.test(e.name)) out.push(p)
  }
  return out
}

function stripExt(p) {
  const i = p.lastIndexOf('.')
  return i >= 0 ? p.slice(0, i) : p
}

async function optimizeLocalImages(manifest) {
  const localFiles = walk('public/images').filter((f) => !/-w800\.webp$/i.test(f))
  let newlyMapped = 0

  for (const file of localFiles) {
    const norm = '/' + path.relative('public', file).replace(/\\/g, '/')
    if (/\/icons\//i.test(norm)) continue

    const baseNoExt = stripExt(file)
    const webpPath = baseNoExt + '.webp'
    const w800Path = baseNoExt + '-w800.webp'
    const webpUrl = stripExt(norm) + '.webp'
    const w800Url = stripExt(norm) + '-w800.webp'

    // Fast skip if already mapped and sibling files exist on disk
    if (manifest[norm] && fs.existsSync(webpPath)) {
      continue
    }

    const buf = fs.readFileSync(file)
    if (buf.length < 15 * 1024) continue
    const ext = path.extname(file).toLowerCase()

    try {
      const meta = await sharp(buf).metadata()
      const webpBuf = await sharp(buf)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 80, effort: 5 })
        .toBuffer()

      if (ext === '.webp' || webpBuf.length < buf.length) {
        fs.writeFileSync(webpPath, webpBuf)
        const entry = { full: webpUrl }
        if ((meta.width || 0) > 850) {
          const w800Buf = await sharp(buf)
            .rotate()
            .resize({ width: 800, withoutEnlargement: true })
            .webp({ quality: 78, effort: 5 })
            .toBuffer()
          if (w800Buf.length < webpBuf.length) {
            fs.writeFileSync(w800Path, w800Buf)
            entry.w800 = w800Url
          }
        }
        manifest[norm] = entry
        newlyMapped++
      }
    } catch {
      // Skip unreadable/corrupt assets
    }
  }

  return newlyMapped
}

async function main() {
  let manifest = {}
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    } catch {
      manifest = {}
    }
  }

  const localAdded = await optimizeLocalImages(manifest)
  if (localAdded > 0 || !fs.existsSync(manifestPath)) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  }

  if (localOnly) {
    console.log(`[optimizeImages] local check complete (${localAdded} newly optimized, ${Object.keys(manifest).length} manifest entries).`)
    return
  }

  // Optional R2 sync when run manually without --local-only
  const { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand } = await import('@aws-sdk/client-s3')
  const BUCKET = process.env.R2_BUCKET_NAME || 'magicglassmedia'
  const PUBLIC_BASE = (process.env.R2_PUBLIC_URL || 'https://media.magicglass.co.in').replace(/\/+$/, '')
  const client = new S3Client({
    endpoint: process.env.R2_ENDPOINT || 'https://e8946ac9629a61bbcaf129fe511e6976.r2.cloudflarestorage.com',
    region: 'auto',
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID || 'f5b19787302bb8af2fc4e6f7ec6b268c',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '73ec9aac097a21ed10bd35d829bb51351524976e9d5eeb726ba7dd121e70c1a9',
    },
    forcePathStyle: true,
  })

  let token
  const r2Objs = []
  do {
    const res = await client.send(new ListObjectsV2Command({ Bucket: BUCKET, ContinuationToken: token }))
    r2Objs.push(...(res.Contents || []))
    token = res.IsTruncated ? res.NextContinuationToken : undefined
  } while (token)

  const existingKeys = new Set(r2Objs.map((o) => o.Key))
  const rasterObjs = r2Objs.filter(
    (o) => o.Key && /\.(png|jpe?g|webp)$/i.test(o.Key) && !/-w800\.webp$/i.test(o.Key)
  )

  let r2Added = 0
  for (const obj of rasterObjs) {
    const key = obj.Key
    const origUrl = `${PUBLIC_BASE}/${key}`
    if (manifest[origUrl]) continue
    if ((obj.Size || 0) < 40 * 1024) continue

    const ext = path.extname(key).toLowerCase()
    const baseKey = stripExt(key)
    const webpKey = `${baseKey}.webp`
    const w800Key = `${baseKey}-w800.webp`

    if (ext === '.webp' && existingKeys.has(w800Key)) {
      manifest[origUrl] = { full: origUrl, w800: `${PUBLIC_BASE}/${w800Key}` }
      r2Added++
      continue
    }

    const getRes = await client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
    const chunks = []
    for await (const c of getRes.Body) chunks.push(c)
    const buf = Buffer.concat(chunks)
    const meta = await sharp(buf).metadata()
    const webpBuf = await sharp(buf)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toBuffer()

    if (ext !== '.webp' && webpBuf.length < buf.length) {
      await client.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: webpKey,
          Body: webpBuf,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      )
      const entry = { full: `${PUBLIC_BASE}/${webpKey}` }
      if ((meta.width || 0) > 850) {
        const w800Buf = await sharp(buf)
          .rotate()
          .resize({ width: 800, withoutEnlargement: true })
          .webp({ quality: 78, effort: 5 })
          .toBuffer()
        if (w800Buf.length < webpBuf.length) {
          await client.send(
            new PutObjectCommand({
              Bucket: BUCKET,
              Key: w800Key,
              Body: w800Buf,
              ContentType: 'image/webp',
              CacheControl: 'public, max-age=31536000, immutable',
            })
          )
          entry.w800 = `${PUBLIC_BASE}/${w800Key}`
        }
      }
      manifest[origUrl] = entry
      r2Added++
    }
  }

  if (r2Added > 0) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  }
  console.log(`[optimizeImages] complete: localAdded=${localAdded}, r2Added=${r2Added}, total=${Object.keys(manifest).length}`)
}

main().catch((err) => {
  console.error('[optimizeImages] failed:', err)
  process.exit(1)
})
