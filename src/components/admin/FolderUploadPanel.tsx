'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Category, Subcategory } from '@/types'
import { FolderUp, Upload, AlertCircle, CheckCircle, X } from 'lucide-react'
import { compressImageForUpload } from '@/lib/image-compress'

const MAX_FILE_BYTES = 50 * 1024 * 1024 // 50 MB
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']

interface SelectedImageFile {
  file: File
  previewUrl: string
}

interface FolderUploadPanelProps {
  onComplete?: () => void
}

export function FolderUploadPanel({ onComplete }: FolderUploadPanelProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [subcategoriesSupported, setSubcategoriesSupported] = useState(true)
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<SelectedImageFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const [errors, setErrors] = useState<string[]>([])
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const folderInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    async function loadCategories() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true })

      if (error) {
        setErrors([`Could not load categories: ${error.message}`])
        return
      }
      const rows = data || []
      setCategories(rows)
      if (rows.length > 0) {
        setSelectedCategoryId(prev => prev || rows[0].id)
      }
    }
    loadCategories()
  }, [])

  useEffect(() => {
    async function loadSubcategories() {
      if (!selectedCategoryId) {
        setSubcategories([])
        setSelectedSubcategoryId('')
        return
      }
      const supabase = createClient()
      const { data, error } = await supabase
        .from('subcategories')
        .select('*')
        .eq('category_id', selectedCategoryId)
        .order('sort_order', { ascending: true })

      if (error) {
        setSubcategoriesSupported(false)
        setSubcategories([])
        setSelectedSubcategoryId('')
        return
      }
      setSubcategoriesSupported(true)
      setSubcategories(data || [])
      setSelectedSubcategoryId('')
    }
    loadSubcategories()
  }, [selectedCategoryId])

  useEffect(() => {
    return () => {
      selectedFiles.forEach(item => URL.revokeObjectURL(item.previewUrl))
    }
  }, [selectedFiles])

  const isImageFile = (file: File) => {
    if (file.type && file.type.startsWith('image/')) return true
    const lowerName = file.name.toLowerCase()
    return ALLOWED_EXTENSIONS.some(ext => lowerName.endsWith(ext))
  }

  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = Array.from(e.target.files || [])
    setErrors([])
    setSuccessMessage(null)

    if (rawFiles.length === 0) return

    const nextErrors: string[] = []
    const validImages: SelectedImageFile[] = []

    for (const file of rawFiles) {
      if (!isImageFile(file)) {
        continue
      }
      if (file.size > MAX_FILE_BYTES) {
        const mb = (file.size / (1024 * 1024)).toFixed(1)
        nextErrors.push(`"${file.name}" is ${mb} MB, which exceeds the 50 MB limit.`)
        continue
      }
      validImages.push({
        file,
        previewUrl: URL.createObjectURL(file),
      })
    }

    if (validImages.length === 0 && nextErrors.length === 0) {
      nextErrors.push('No image files were found inside the selected folder. Choose a folder containing JPG, PNG, or WebP photos.')
    }

    setErrors(nextErrors)
    setSelectedFiles(validImages)
    e.target.value = ''
  }

  const clearSelection = () => {
    setSelectedFiles([])
    setErrors([])
    setSuccessMessage(null)
    setProgress({ current: 0, total: 0 })
  }

  const handleUploadFolder = async () => {
    setErrors([])
    setSuccessMessage(null)

    if (!selectedCategoryId) {
      setErrors(['Please select a furniture category before uploading the folder.'])
      return
    }
    if (selectedFiles.length === 0) {
      setErrors(['Please select a folder containing product images first.'])
      return
    }

    const category = categories.find(c => c.id === selectedCategoryId)
    const categorySlug = category?.slug || 'uncategorized'

    setUploading(true)
    setProgress({ current: 0, total: selectedFiles.length })

    const supabase = createClient()
    const uploadErrors: string[] = []
    let successCount = 0

    for (let i = 0; i < selectedFiles.length; i++) {
      const { file } = selectedFiles[i]
      setProgress({ current: i + 1, total: selectedFiles.length })

      if (file.size > MAX_FILE_BYTES) {
        const mb = (file.size / (1024 * 1024)).toFixed(1)
        uploadErrors.push(`"${file.name}" skipped (${mb} MB exceeds 50 MB limit).`)
        continue
      }

      let publicUrl = ''
      try {
        const preparedFile = await compressImageForUpload(file, { maxWidth: 1200, quality: 0.8 })
        const body = new FormData()
        body.append('file', preparedFile)
        body.append('folder', 'products')
        body.append('subfolder', categorySlug)

        const res = await fetch('/api/upload', { method: 'POST', body })
        const json = (await res.json()) as { url?: string; error?: string }

        if (!res.ok || !json.url) {
          uploadErrors.push(`"${file.name}" upload failed: ${json.error || `HTTP ${res.status}`}`)
          continue
        }
        publicUrl = json.url
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error'
        uploadErrors.push(`"${file.name}" upload failed: ${msg}`)
        continue
      }

      const uniqueSlug = `${categorySlug}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`
      const insertPayload: Record<string, unknown> = {
        name: '',
        slug: uniqueSlug,
        category_id: selectedCategoryId,
        customization_available: true,
        is_featured: false,
        is_available: true,
        display_order: i,
      }
      if (subcategoriesSupported || selectedSubcategoryId) {
        insertPayload.subcategory_id = selectedSubcategoryId || null
      }

      const { data: productRow, error: productError } = await supabase
        .from('products')
        .insert(insertPayload)
        .select('id')
        .single()

      if (productError || !productRow) {
        uploadErrors.push(`"${file.name}" database insert failed: ${productError?.message || 'Could not create product row'}`)
        continue
      }

      const { error: imageRowError } = await supabase
        .from('product_images')
        .insert({
          product_id: productRow.id,
          image_url: publicUrl,
          is_primary: true,
          display_order: 0,
        })

      if (imageRowError) {
        uploadErrors.push(`"${file.name}" image link failed: ${imageRowError.message}`)
        continue
      }

      successCount++
    }

    setUploading(false)
    setErrors(uploadErrors)

    if (successCount > 0) {
      setSuccessMessage(
        `Uploaded ${successCount} of ${selectedFiles.length} photo${selectedFiles.length !== 1 ? 's' : ''} to R2 inside ${category?.name || 'category'}.`
      )
      setSelectedFiles([])
      onComplete?.()
    }
  }

  return (
    <div className="bg-white rounded-sm border border-stone-300 p-6 shadow-md shadow-[#14110E]/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="font-serif text-xl text-[#14110E] flex items-center gap-2">
            <FolderUp className="w-5 h-5 text-[#8B6730]" />
            <span>Bulk Whole-Folder Upload (Cloudflare R2)</span>
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Select a category (and optional subcategory), then pick a whole folder of photos. Each image uploads directly to R2 and is added to your catalogue.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-5">
        <div>
          <label htmlFor="folder-category" className="admin-label">
            Target Category *
          </label>
          <select
            id="folder-category"
            value={selectedCategoryId}
            onChange={e => setSelectedCategoryId(e.target.value)}
            disabled={uploading}
            className="admin-input"
          >
            <option value="">Select category</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="folder-subcategory" className="admin-label">
            Subcategory (Optional)
          </label>
          <select
            id="folder-subcategory"
            value={selectedSubcategoryId}
            onChange={e => setSelectedSubcategoryId(e.target.value)}
            disabled={uploading || !selectedCategoryId || subcategories.length === 0}
            className="admin-input disabled:opacity-60"
          >
            <option value="">
              {subcategories.length === 0 ? 'No subcategories' : 'All / Unassigned'}
            </option>
            {subcategories.map(sub => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="admin-label">Select Folder of Images (max 50 MB each)</label>
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-stone-300 hover:border-[#A8824A] rounded-sm px-4 py-2.5 cursor-pointer bg-[#F7F4EF]/60 transition-colors">
            <FolderUp className="w-4 h-4 text-[#8B6730]" />
            <span className="text-sm font-medium text-[#14110E] whitespace-nowrap">
              {selectedFiles.length > 0
                ? `${selectedFiles.length} photo${selectedFiles.length !== 1 ? 's' : ''} ready`
                : 'Choose Image Folder'}
            </span>
            <input
              ref={folderInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFolderSelect}
              disabled={uploading}
              className="hidden"
              {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
            />
          </label>
        </div>
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="mb-4 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm text-xs sm:text-sm space-y-1"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Upload Notices</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5">
            {errors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 bg-green-50 border border-green-300 text-green-800 px-4 py-3 rounded-sm text-sm font-medium"
        >
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {uploading && (
        <div className="mb-5 p-4 bg-[#EFEAE2] border border-stone-300 rounded-sm">
          <div className="flex items-center justify-between text-sm font-medium text-[#14110E] mb-2 tabular-slashed">
            <span>
              Uploading {progress.current} of {progress.total}...
            </span>
            <span>
              {progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0}%
            </span>
          </div>
          <div className="w-full h-2 bg-stone-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C59B5F] transition-all duration-200"
              style={{
                width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      )}

      {selectedFiles.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 max-h-64 overflow-y-auto p-1">
            {selectedFiles.map((item, idx) => (
              <div
                key={`${item.file.name}-${idx}`}
                className="relative aspect-square rounded-sm overflow-hidden border border-stone-300 bg-[#EFEAE2]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-[#14110E]/75 text-[#F7F4EF] text-[10px] px-1.5 py-0.5 truncate">
                  {item.file.name}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={handleUploadFolder}
              disabled={uploading || !selectedCategoryId}
              className="btn-primary whitespace-nowrap disabled:opacity-60"
            >
              <Upload className="w-4 h-4 flex-shrink-0" />
              <span>
                {uploading
                  ? `Uploading ${progress.current} of ${progress.total}...`
                  : `Upload Folder (${selectedFiles.length} Photos)`}
              </span>
            </button>
            {!uploading && (
              <button
                type="button"
                onClick={clearSelection}
                className="btn-secondary whitespace-nowrap"
              >
                <X className="w-4 h-4 flex-shrink-0" />
                <span>Clear Selection</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
