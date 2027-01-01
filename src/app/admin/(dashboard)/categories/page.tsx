'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Category, Subcategory } from '@/types'
import { slugify } from '@/lib/utils'
import { compressImageForUpload } from '@/lib/image-compress'
import { Plus, Pencil, Trash2, Upload, X, Check } from 'lucide-react'
import { Toast, useToast } from '@/components/admin/Toast'
import { ConfirmModal } from '@/components/admin/ConfirmModal'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Category> | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [uploadingSubId, setUploadingSubId] = useState<string | null>(null)
  const { toast, show, hide } = useToast()

  const fetchData = useCallback(async () => {
    const supabase = createClient()
    const [{ data: catData }, { data: subData }] = await Promise.all([
      supabase.from('categories').select('*').order('display_order'),
      supabase.from('subcategories').select('*').order('sort_order'),
    ])
    setCategories(catData || [])
    setSubcategories((subData as Subcategory[]) || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 50 * 1024 * 1024) { show('Max file size is 50MB', 'error'); return }
    setImageUploading(true)
    try {
      const preparedFile = await compressImageForUpload(file, { maxWidth: 1200, quality: 0.8 })
      const body = new FormData()
      body.append('file', preparedFile)
      body.append('folder', 'categories')
      if (editing?.slug || editing?.name) {
        body.append('subfolder', editing.slug || slugify(editing.name || ''))
      }
      const res = await fetch('/api/upload', { method: 'POST', body })
      const json = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !json.url) {
        show(json.error || 'Image upload failed', 'error')
        setImageUploading(false)
        return
      }
      setEditing(prev => prev ? { ...prev, image_url: json.url! } : prev)
      show('Image uploaded to R2')
    } catch {
      show('Failed to upload image. Check your connection and R2 settings.', 'error')
    } finally {
      setImageUploading(false)
      e.target.value = ''
    }
  }

  const handleSubcategoryThumbnailUpload = async (
    sub: Subcategory,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 50 * 1024 * 1024) { show('Max file size is 50MB', 'error'); return }
    setUploadingSubId(sub.id)
    try {
      const preparedFile = await compressImageForUpload(file, { maxWidth: 1200, quality: 0.8 })
      const body = new FormData()
      body.append('file', preparedFile)
      body.append('folder', 'categories')
      body.append('subfolder', `sub-${sub.slug}`)
      const res = await fetch('/api/upload', { method: 'POST', body })
      const json = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !json.url) {
        show(json.error || 'Subcategory upload failed', 'error')
        return
      }

      const supabase = createClient()
      const { error } = await supabase
        .from('subcategories')
        .update({ image_url: json.url })
        .eq('id', sub.id)

      if (error) {
        show(
          `Uploaded to R2, but failed to save URL in database: ${error.message}. Make sure "image_url" column exists on subcategories.`,
          'error'
        )
        return
      }
      fetchData()
      show(`${sub.name} thumbnail updated!`)
    } catch {
      show('Failed to upload subcategory thumbnail.', 'error')
    } finally {
      setUploadingSubId(null)
      e.target.value = ''
    }
  }

  const handleRemoveSubcategoryThumbnail = async (sub: Subcategory) => {
    if (!sub.image_url) return
    if (!sub.image_url.includes('supabase.co')) {
      fetch('/api/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sub.image_url }),
      }).catch(() => {})
    }
    const supabase = createClient()
    const { error } = await supabase
      .from('subcategories')
      .update({ image_url: null })
      .eq('id', sub.id)

    if (error) {
      show(error.message, 'error')
      return
    }
    fetchData()
    show(`${sub.name} thumbnail removed`)
  }

  const handleSave = async () => {
    if (!editing?.name) return
    setSaving(true)
    const supabase = createClient()
    const payload = {
      name: editing.name,
      slug: editing.slug || slugify(editing.name),
      description: editing.description || null,
      image_url: editing.image_url || null,
      display_order: editing.display_order || 0,
    }
    const { error } = editing.id
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload)
    setSaving(false)
    if (error) {
      show(error.message, 'error')
      return
    }
    setEditing(null)
    fetchData()
    show(editing.id ? 'Category updated!' : 'Category created!')
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const supabase = createClient()
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', deleteId)
    if (count && count > 0) {
      show(`Cannot delete — ${count} product(s) use this category`, 'error')
      setDeleting(false)
      setDeleteId(null)
      return
    }
    const { error } = await supabase.from('categories').delete().eq('id', deleteId)
    setDeleting(false)
    setDeleteId(null)
    if (error) {
      show(error.message, 'error')
      return
    }
    fetchData()
    show('Category deleted')
  }

  const categoryNameById = new Map(categories.map(c => [c.id, c.name]))

  return (
    <div className="space-y-8">
      {toast && <Toast {...toast} onClose={hide} />}
      {deleteId && (
        <ConfirmModal
          title="Delete Category"
          message="Are you sure? Products in this category will lose their category assignment."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}

      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-2xl md:text-3xl text-espresso">Categories</h1>
          <button
            onClick={() => setEditing({ name: '', slug: '', description: '', display_order: categories.length })}
            className="btn-primary text-sm px-4 py-2"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>

        {editing !== null && (
          <div className="bg-white rounded-sm border border-cream-secondary p-6 mb-6">
            <h2 className="font-serif text-lg text-espresso mb-4">{editing.id ? 'Edit' : 'New'} Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Name *</label>
                <input
                  value={editing.name || ''}
                  onChange={e => setEditing(p => p ? {
                    ...p,
                    name: e.target.value,
                    slug: p.id ? p.slug : slugify(e.target.value)
                  } : p)}
                  className="admin-input"
                  placeholder="Category name"
                />
              </div>
              <div>
                <label className="admin-label">Slug</label>
                <input
                  value={editing.slug || ''}
                  onChange={e => setEditing(p => p ? { ...p, slug: e.target.value } : p)}
                  className="admin-input"
                />
              </div>
              <div className="md:col-span-2">
                <label className="admin-label">Description</label>
                <input
                  value={editing.description || ''}
                  onChange={e => setEditing(p => p ? { ...p, description: e.target.value } : p)}
                  className="admin-input"
                  placeholder="Short description"
                />
              </div>
              <div>
                <label className="admin-label">Display Order</label>
                <input
                  type="number"
                  value={editing.display_order || 0}
                  onChange={e => setEditing(p => p ? { ...p, display_order: parseInt(e.target.value) || 0 } : p)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Category Image</label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="btn-secondary text-sm px-3 py-1.5 inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    {imageUploading ? 'Uploading...' : 'Upload Image'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={imageUploading}
                  />
                </label>
                {editing.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={editing.image_url} alt="" className="w-20 h-20 object-cover rounded-sm mt-2" />
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleSave} disabled={saving} className="btn-primary text-sm px-4 py-2">
                <Check className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Category'}
              </button>
              <button onClick={() => setEditing(null)} className="btn-secondary text-sm px-4 py-2">
                <X className="w-4 h-4" /> Cancel
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-sm border border-cream-secondary overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-cream-secondary/50">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-espresso/50 uppercase tracking-wide">Category</th>
                <th className="text-left px-4 py-3 text-xs text-espresso/50 uppercase tracking-wide hidden md:table-cell">Slug</th>
                <th className="text-left px-4 py-3 text-xs text-espresso/50 uppercase tracking-wide hidden lg:table-cell">Order</th>
                <th className="text-right px-4 py-3 text-xs text-espresso/50 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-secondary">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-cream/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {cat.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cat.image_url} alt={cat.name} className="w-10 h-10 object-cover rounded-sm flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 bg-cream-secondary rounded-sm flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-medium text-espresso">{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs text-espresso/50 truncate max-w-[200px]">{cat.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-espresso/50 font-mono text-xs hidden md:table-cell">{cat.slug}</td>
                  <td className="px-4 py-3 text-espresso/50 hidden lg:table-cell">{cat.display_order}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setEditing(cat)} className="p-1.5 text-teak hover:bg-cream-secondary rounded-sm transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(cat.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-sm transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-espresso/40 font-serif">No categories yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subcategories Thumbnail Management */}
      <div>
        <div className="mb-4">
          <h2 className="font-serif text-xl md:text-2xl text-espresso">Subcategory Thumbnails</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Upload cover images for the showcase blocks on category pages (stored in Cloudflare R2).
          </p>
        </div>

        <div className="bg-white rounded-sm border border-stone-300 overflow-hidden">
          {subcategories.length === 0 ? (
            <div className="p-8 text-center text-stone-600 text-sm">
              No subcategories found yet. Run the subcategories SQL setup in Supabase to seed Modern Sofa, Classic Sofa, Plywood Beds, Sagwan Wood Beds, Single Door, and Double Door.
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {subcategories.map(sub => {
                const parentName = categoryNameById.get(sub.category_id) || 'Category'
                const isUploading = uploadingSubId === sub.id
                return (
                  <div key={sub.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 bg-[#EFEAE2] border border-stone-300 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {sub.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={sub.image_url} alt={sub.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-stone-500">No img</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[#14110E] truncate">{sub.name}</p>
                        <p className="text-xs text-stone-600 truncate">
                          {parentName} · <span className="font-mono">{sub.slug}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer">
                        <span className="btn-secondary text-xs px-3 py-1.5 whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{isUploading ? 'Uploading...' : sub.image_url ? 'Change Thumbnail' : 'Upload Thumbnail'}</span>
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={e => handleSubcategoryThumbnailUpload(sub, e)}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                      {sub.image_url && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSubcategoryThumbnail(sub)}
                          title="Remove thumbnail"
                          className="p-1.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-sm transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
