import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

export function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim()
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim()
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim()
  const bucketName = process.env.R2_BUCKET_NAME?.trim()
  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/+$/, '')

  const missing: string[] = []
  if (!accountId) missing.push('R2_ACCOUNT_ID')
  if (!accessKeyId) missing.push('R2_ACCESS_KEY_ID')
  if (!secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY')
  if (!bucketName) missing.push('R2_BUCKET_NAME')
  if (!publicUrl) missing.push('R2_PUBLIC_URL')

  if (missing.length > 0) {
    throw new Error(
      `Cloudflare R2 is not configured. Missing environment variable(s): ${missing.join(', ')}. Add them to .env.local or Vercel Environment Variables.`
    )
  }

  return {
    accountId: accountId!,
    accessKeyId: accessKeyId!,
    secretAccessKey: secretAccessKey!,
    bucketName: bucketName!,
    publicUrl: publicUrl!,
  }
}

export function createR2Client() {
  const { accountId, accessKeyId, secretAccessKey } = getR2Config()
  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  })
}

export async function uploadToR2(params: {
  buffer: Buffer
  key: string
  contentType: string
}): Promise<{ key: string; url: string }> {
  const { bucketName, publicUrl } = getR2Config()
  const client = createR2Client()

  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: params.key,
      Body: params.buffer,
      ContentType: params.contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  )

  return {
    key: params.key,
    url: `${publicUrl}/${params.key}`,
  }
}

export function extractR2KeyFromUrl(urlOrKey: string): string | null {
  const trimmed = urlOrKey.trim()
  if (!trimmed) return null

  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/+$/, '')
  if (publicUrl && trimmed.startsWith(`${publicUrl}/`)) {
    return trimmed.slice(publicUrl.length + 1)
  }

  // Fallback check if URL matches an r2.dev or r2.cloudflarestorage.com host
  try {
    const parsed = new URL(trimmed)
    if (
      parsed.hostname.endsWith('.r2.dev') ||
      parsed.hostname.endsWith('.r2.cloudflarestorage.com')
    ) {
      return parsed.pathname.replace(/^\/+/, '') || null
    }
    return null
  } catch {
    // Raw object key (e.g. "products/wooden-beds/photo.jpg")
    return trimmed.replace(/^\/+/, '')
  }
}

export async function deleteFromR2(urlOrKey: string): Promise<{ deleted: boolean; key: string | null }> {
  const key = extractR2KeyFromUrl(urlOrKey)
  if (!key) {
    return { deleted: false, key: null }
  }

  const { bucketName } = getR2Config()
  const client = createR2Client()

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  )

  return { deleted: true, key }
}
