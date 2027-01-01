'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Category, Subcategory, ProductImage } from '@/types'
import { slugify } from '@/lib/utils'
import { compressImageForUpload } from '@/lib/image-compress'
import { Toast, useToast } from './Toast'
import { Upload, X, Star, AlertCircle } from 'lucide-react'

interface ProductFormData {
  id?: string
  name: string | null
  slug: string
  description: string | null
  category_id: string | null
  subcategory_id?: string | null
  price: number | null
  material: string | null
  sizes: string[]
  colors: string[]
  customization_available: boolean
  is_featured: boolean
  is_available: boolean
  display_order: number
  product_images?: ProductImage[]
}

interface ProductFormProps {
  product?: ProductFormData
}

function formatProductError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('duplicate key') || lower.includes('unique constraint') || lower.includes('products_slug_key')) {
    return 'A product with this URL slug already exists. Change the URL Slug field to a unique value (for example, add "-2" or the finish name).'
  }
  if (lower.includes('permission denied') || lower.includes('row-level security')) {
    return 'Permission denied while saving. Please make sure you are signed in as the store owner.'
  }
  return message
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const { toast, show, hide } = useToast()

  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [subcategoriesSupported, setSubcategoriesSupported] = useState(true)
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<ProductImage[]>(product?.product_images || [])
  const [uploadingImages, setUploadingImages] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    description: product?.description || '',
    category_id: product?.category_id || '',
    subcategory_id: product?.subcategory_id || '',
    price: product?.price?.toString() || '',
    material: product?.material || '',
    sizes: product?.sizes?.join(', ') || '',
    colors: product?.colors?.join(', ') || '',
    customization_available: product?.customization_available ?? true,
    is_featured: product?.is_featured ?? false,
    is_available: product?.is_available ?? true,
    display_order: product?.display_order?.toString() || '0',
  })

  useEffect(() => {
    async function fetchCategories() {
      const client = createClient()
      const { data, error } = await client.from('categories').select('*').order('display_order')
      if (error) {
        setFormError('Could not load product categories from the database. Refresh the page and try again.')
        return
      }
      setCategories(data || [])
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    async function fetchSubcategories() {
      if (!form.category_id) {
        setSubcategories([])
        return
      }
      const client = createClient()
      const { data, error } = await client
        .from('subcategories')
        .select('*')
        .eq('category_id', form.category_id)
        .order('sort_order', { ascending: true })

      if (error) {
        // Subcategories table might not be migrated yet; fail gracefully without breaking product saves
        setSubcategoriesSupported(false)
        setSubcategories([])
        return
      }

      setSubcategoriesSupported(true)
      const rows = data || []
      setSubcategories(rows)
      setForm(f => {
        if (!f.subcategory_id) return f
        const stillValid = rows.some(s => s.id === f.subcategory_id)
        return stillValid ? f : { ...f, subcategory_id: '' }
      })
    }
    fetchSubcategories()
  }, [form.category_id])

  const handleNameChange = (name: string) => {
    setFormError(null)
    setForm(f => ({ ...f, name, slug: product ? f.slug : slugify(name) }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploadError(null)
    setUploadingImages(true)

    const errors: string[] = []
    let uploadedCount = 0
    const selectedCategory = categories.find(c => c.id === form.category_id)

    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
        errors.push(`"${file.name}" is ${sizeMb} MB (maximum allowed is 50 MB). Resize or compress the photo first.`)
        continue
      }
      if (file.type && !file.type.startsWith('image/')) {
        errors.push(`"${file.name}" has unsupported format "${file.type}". Use JPG, PNG, or WebP images.`)
        continue
      }

      try {
        const preparedFile = await compressImageForUpload(file, { maxWidth: 1200, quality: 0.8 })
        const body = new FormData()
        body.append('file', preparedFile)
        body.append('folder', 'products')
        if (selectedCategory?.slug) {
          body.append('subfolder', selectedCategory.slug)
        }

        const res = await fetch('/api/upload', { method: 'POST', body })
        const json = (await res.json()) as { url?: string; error?: string }

        if (!res.ok || !json.url) {
          errors.push(`Could not upload "${file.name}": ${json.error || `HTTP ${res.status}`}`)
          continue
        }

        setImages(prev => [
          ...prev,
          {
            id: `temp-${Date.now()}-${Math.random()}`,
            product_id: product?.id || '',
            image_url: json.url!,
            is_primary: prev.length === 0,
            display_order: prev.length,
          },
        ])
        uploadedCount++
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error'
        errors.push(`Could not upload "${file.name}": ${msg}`)
      }
    }

    setUploadingImages(false)
    e.target.value = ''

    if (errors.length > 0) {
      setUploadError(errors.join(' '))
      show(errors[0], 'error')
    } else if (uploadedCount > 0) {
      show(`${uploadedCount} image${uploadedCount > 1 ? 's' : ''} uploaded successfully`)
    }
  }

  const removeImage = (idx: number) => {
    const removed = images[idx]
    if (removed?.image_url && !removed.image_url.includes('supabase.co')) {
      fetch('/api/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: removed.image_url }),
      }).catch(() => {})
    }

    setImages(prev => {
      const updated = prev.filter((_, i) => i !== idx)
      if (updated.length > 0 && !updated.some(img => img.is_primary)) {
        updated[0] = { ...updated[0], is_primary: true }
      }
      return updated
    })
  }

  const setPrimary = (idx: number) => {
    setImages(prev => prev.map((img, i) => ({ ...img, is_primary: i === idx })))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const trimmedName = form.name.trim()
    const selectedCategory = categories.find(c => c.id === form.category_id)
    const fallbackSlug = `${selectedCategory?.slug || 'item'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const trimmedSlug = slugify(form.slug.trim()) || slugify(trimmedName) || fallbackSlug

    if (form.price && (Number.isNaN(Number(form.price)) || parseFloat(form.price) < 0)) {
      setFormError('Price must be a valid positive number (or leave blank for "Price on Request").')
      return
    }

    setLoading(true)

    const productData: Record<string, unknown> = {
      name: trimmedName || '',
      slug: trimmedSlug,
      description: form.description.trim() || null,
      category_id: form.category_id || null,
      price: form.price ? parseFloat(form.price) : null,
      material: form.material.trim() || null,
      sizes: form.sizes ? form.sizes.split(',').map(s => s.trim()).filter(Boolean) : [],
      colors: form.colors ? form.colors.split(',').map(c => c.trim()).filter(Boolean) : [],
      customization_available: form.customization_available,
      is_featured: form.is_featured,
      is_available: form.is_available,
      display_order: parseInt(form.display_order) || 0,
    }
    if (subcategoriesSupported || form.subcategory_id) {
      productData.subcategory_id = form.subcategory_id || null
    }

    let productId = product?.id
    if (product?.id) {
      const { error } = await supabase.from('products').update(productData).eq('id', product.id)
      if (error) {
        const msg = formatProductError(error.message)
        setFormError(msg)
        show(msg, 'error')
        setLoading(false)
        return
      }
    } else {
      const { data, error } = await supabase.from('products').insert(productData).select().single()
      if (error) {
        const msg = formatProductError(error.message)
        setFormError(msg)
        show(msg, 'error')
        setLoading(false)
        return
      }
      productId = data.id
    }

    if (productId) {
      const { error: deleteErr } = await supabase.from('product_images').delete().eq('product_id', productId)
      if (deleteErr) {
        const msg = `Product saved, but updating gallery images failed: ${deleteErr.message}`
        setFormError(msg)
        show(msg, 'error')
        setLoading(false)
        return
      }
      if (images.length > 0) {
        const { error: insertErr } = await supabase.from('product_images').insert(
          images.map((img, idx) => ({
            product_id: productId,
            image_url: img.image_url,
            is_primary: img.is_primary,
            display_order: idx,
          }))
        )
        if (insertErr) {
          const msg = `Product saved, but attaching uploaded images failed: ${insertErr.message}`
          setFormError(msg)
          show(msg, 'error')
          setLoading(false)
          return
        }
      }
    }

    show(product ? 'Product updated!' : 'Product created!')
    setTimeout(() => router.push('/admin/products'), 1000)
  }

  return (
    <div>
      {toast && <Toast {...toast} onClose={hide} />}
      <form onSubmit={handleSubmit} noValidate className="max-w-4xl space-y-6">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm text-sm leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="admin-label">Product Name (Optional)</label>
            <input
              value={form.name}
              onChange={e => handleNameChange(e.target.value)}
              className="admin-input"
              placeholder="Optional — leave blank for photo-only listing"
            />
          </div>
          <div>
            <label className="admin-label">URL Slug (Auto-generated if blank)</label>
            <input
              value={form.slug}
              onChange={e => {
                setFormError(null)
                setForm(f => ({ ...f, slug: e.target.value }))
              }}
              className="admin-input"
              placeholder="auto-generated from name or category"
            />
          </div>
        </div>

        <div>
          <label className="admin-label">Description</label>
          <textarea
            rows={4}
            value={form.description || ''}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="admin-input resize-none"
            placeholder="Describe the product..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="admin-label">Category</label>
            <select
              value={form.category_id || ''}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value, subcategory_id: '' }))}
              className="admin-input"
            >
              <option value="">Select category</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label className="admin-label">Subcategory (Optional)</label>
            <select
              value={form.subcategory_id || ''}
              onChange={e => setForm(f => ({ ...f, subcategory_id: e.target.value }))}
              disabled={!form.category_id || subcategories.length === 0}
              className="admin-input disabled:opacity-60"
            >
              <option value="">
                {subcategories.length === 0 ? 'No subcategories' : 'All / Unassigned'}
              </option>
              {subcategories.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label">Price (₹) — blank = &quot;On Request&quot;</label>
            <input
              type="number"
              value={form.price}
              onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
              className="admin-input tabular-slashed"
              placeholder="e.g. 25000"
              min="0"
            />
          </div>
          <div>
            <label className="admin-label">Material</label>
            <input
              value={form.material || ''}
              onChange={e => setForm(f => ({ ...f, material: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Sagwan Teak Wood"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Available Sizes (comma-separated)</label>
            <input
              value={form.sizes}
              onChange={e => setForm(f => ({ ...f, sizes: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Single, Double, Queen, King"
            />
          </div>
          <div>
            <label className="admin-label">Available Colors (comma-separated)</label>
            <input
              value={form.colors}
              onChange={e => setForm(f => ({ ...f, colors: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Walnut, Natural Teak, White"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="admin-label">Display Order</label>
            <input
              type="number"
              value={form.display_order}
              onChange={e => setForm(f => ({ ...f, display_order: e.target.value }))}
              className="admin-input tabular-slashed"
              min="0"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer pb-2">
            <input
              type="checkbox"
              checked={form.customization_available}
              onChange={e => setForm(f => ({ ...f, customization_available: e.target.checked }))}
              className="w-4 h-4 accent-[#C59B5F]"
            />
            <span className="text-sm text-[#14110E]">Customizable</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer pb-2">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
              className="w-4 h-4 accent-[#C59B5F]"
            />
            <span className="text-sm text-[#14110E]">Featured</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer pb-2">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={e => setForm(f => ({ ...f, is_available: e.target.checked }))}
              className="w-4 h-4 accent-[#C59B5F]"
            />
            <span className="text-sm text-[#14110E]">Available</span>
          </label>
        </div>

        {/* Image Uploader */}
        <div>
          <label className="admin-label mb-2">Product Images</label>
          <label className="border-2 border-dashed border-stone-300 rounded-sm p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-[#A8824A] transition-colors bg-white">
            <Upload className="w-8 h-8 text-stone-500" />
            <p className="text-sm text-stone-600 text-center">
              Click to upload images (JPG, PNG, WebP — max 50MB each)
            </p>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="hidden"
              disabled={uploadingImages}
            />
            {uploadingImages && (
              <p className="text-[#8B6730] text-sm font-medium">Uploading images...</p>
            )}
          </label>

          {uploadError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm text-sm leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.image_url} alt="" className="w-full aspect-square object-cover rounded-sm border border-stone-300" />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out rounded-sm flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPrimary(idx)}
                      title="Set as primary"
                      className={`p-1.5 rounded-full ${img.is_primary ? 'bg-[#C59B5F]' : 'bg-white/90'}`}
                    >
                      <Star className="w-3 h-3 text-[#14110E]" fill={img.is_primary ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove image"
                      className="p-1.5 bg-red-600 rounded-full"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                  {img.is_primary && (
                    <span className="absolute top-1 left-1 bg-[#C59B5F] text-[#14110E] text-xs font-semibold px-1.5 rounded-sm leading-5">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-stone-300">
          <button type="submit" disabled={loading || uploadingImages} className="btn-primary whitespace-nowrap disabled:opacity-60">
            {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="btn-secondary whitespace-nowrap"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
