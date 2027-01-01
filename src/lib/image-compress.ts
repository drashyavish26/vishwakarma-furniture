/**
 * Client-side HTML5 canvas compression for admin uploads.
 * Resizes images wider than `maxWidth` (preserving aspect ratio) and encodes to WebP.
 * Non-image files and animated/vector formats are returned untouched, and any error falls back to original.
 */
export async function compressImageForUpload(
  file: File,
  options?: { maxWidth?: number; quality?: number }
): Promise<File> {
  const maxWidth = options?.maxWidth ?? 1200
  const quality = options?.quality ?? 0.8

  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    !file.type.startsWith('image/') ||
    file.type === 'image/gif' ||
    file.type === 'image/svg+xml'
  ) {
    return file
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.decoding = 'async'
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not decode image for compression'))
      el.src = objectUrl
    })

    const naturalWidth = img.naturalWidth || img.width
    const naturalHeight = img.naturalHeight || img.height
    if (!naturalWidth || !naturalHeight) {
      return file
    }

    const shouldResize = naturalWidth > maxWidth
    const targetWidth = shouldResize ? maxWidth : naturalWidth
    const targetHeight = shouldResize
      ? Math.max(1, Math.round((naturalHeight * maxWidth) / naturalWidth))
      : naturalHeight

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) return file

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

    const blob = await new Promise<Blob | null>(resolve => {
      canvas.toBlob(result => resolve(result), 'image/webp', quality)
    })

    if (!blob || blob.size === 0 || blob.type !== 'image/webp') {
      return file
    }

    // Keep original file if it wasn't resized and already smaller as WebP
    if (!shouldResize && file.type === 'image/webp' && blob.size >= file.size) {
      return file
    }

    const dotIdx = file.name.lastIndexOf('.')
    const baseName = dotIdx > 0 ? file.name.slice(0, dotIdx) : file.name
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    })
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
