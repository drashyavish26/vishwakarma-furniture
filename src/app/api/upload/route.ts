import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uploadToR2, deleteFromR2 } from '@/lib/r2'

const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50 MB
const ALLOWED_FOLDERS = new Set(['products', 'categories', 'projects'])
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']

async function verifyAdminOwner() {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { ok: false as const, status: 401, error: 'Unauthorized: please sign in as admin first.' }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile || profile.role !== 'owner') {
    return { ok: false as const, status: 403, error: 'Forbidden: owner role is required to manage uploads.' }
  }

  return { ok: true as const, user }
}

function isSupportedImage(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true
  const lower = file.name.toLowerCase()
  return ALLOWED_EXTENSIONS.some(ext => lower.endsWith(ext))
}

function inferContentType(file: File): string {
  if (file.type && file.type.startsWith('image/')) return file.type
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.avif')) return 'image/avif'
  if (lower.endsWith('.gif')) return 'image/gif'
  return 'image/jpeg'
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminOwner()
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const rawFolder = (formData.get('folder') as string | null) || 'products'
    const rawSubfolder = (formData.get('subfolder') as string | null) || ''

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided in request.' }, { status: 400 })
    }

    if (!isSupportedImage(file)) {
      return NextResponse.json(
        { error: `"${file.name}" is not a supported image format. Use JPG, PNG, WebP, or AVIF.` },
        { status: 400 }
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      const mb = (file.size / (1024 * 1024)).toFixed(1)
      return NextResponse.json(
        { error: `"${file.name}" is ${mb} MB, which exceeds the 50 MB upload limit.` },
        { status: 400 }
      )
    }

    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'products'
    const cleanSubfolder = rawSubfolder
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const prefix = cleanSubfolder ? `${folder}/${cleanSubfolder}` : folder
    const key = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safeFileName}`

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const result = await uploadToR2({
      buffer,
      key,
      contentType: inferContentType(file),
    })

    return NextResponse.json({ url: result.url, key: result.key })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected upload error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await verifyAdminOwner()
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    let target = request.nextUrl.searchParams.get('url') || request.nextUrl.searchParams.get('key') || ''
    if (!target) {
      try {
        const body = (await request.json()) as { url?: string; key?: string }
        target = body.url || body.key || ''
      } catch {
        // Ignore empty body
      }
    }

    if (!target) {
      return NextResponse.json({ error: 'Missing image url or key to delete.' }, { status: 400 })
    }

    const res = await deleteFromR2(target)
    return NextResponse.json({ ok: true, ...res })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete image from R2'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
