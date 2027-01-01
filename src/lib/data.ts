import { createClient } from '@/lib/supabase/server'
import { Category, Subcategory, Product, Project, SiteSettings } from '@/types'
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '@/lib/utils'

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('site_settings').select('*').eq('id', 1).single()
    if (error || !data) return DEFAULT_SETTINGS
    return data
  } catch {
    return DEFAULT_SETTINGS
  }
}

function normalizeCategoryDisplay(cat: Category): Category {
  if (cat.slug === 'sagwan-furniture' && cat.name === 'Sagwan Furniture') {
    return { ...cat, name: 'Doors' }
  }
  return cat
}

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('categories').select('*').order('display_order', { ascending: true })
    if (error || !data) return DEFAULT_CATEGORIES as Category[]
    return data.map(normalizeCategoryDisplay)
  } catch {
    return DEFAULT_CATEGORIES as Category[]
  }
}

export async function getCategoriesWithCoverFallback(): Promise<Category[]> {
  const categories = await getCategories()
  const missingIds = categories.filter(c => !c.image_url).map(c => c.id)
  if (missingIds.length === 0) return categories

  try {
    const supabase = await createClient()
    const { data: products } = await supabase
      .from('products')
      .select('category_id, product_images(image_url, is_primary, display_order)')
      .in('category_id', missingIds)
      .eq('is_available', true)
      .order('display_order', { ascending: true })

    if (!products || products.length === 0) return categories

    const coverByCategory = new Map<string, string>()
    for (const p of products) {
      if (!p.category_id || coverByCategory.has(p.category_id)) continue
      const imgs = (p.product_images as { image_url: string; is_primary: boolean; display_order: number }[] | null) || []
      if (imgs.length === 0) continue
      const sorted = [...imgs].sort((a, b) => {
        if (a.is_primary) return -1
        if (b.is_primary) return 1
        return a.display_order - b.display_order
      })
      if (sorted[0]?.image_url) {
        coverByCategory.set(p.category_id, sorted[0].image_url)
      }
    }

    return categories.map(cat =>
      cat.image_url ? cat : { ...cat, image_url: coverByCategory.get(cat.id) || null }
    )
  } catch {
    return categories
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('categories').select('*').eq('slug', slug).single()
    if (!error && data) return normalizeCategoryDisplay(data)

    if (slug === 'doors') {
      const { data: legacy } = await supabase
        .from('categories').select('*').eq('slug', 'sagwan-furniture').single()
      if (legacy) return normalizeCategoryDisplay(legacy)
    }

    const fallback = DEFAULT_CATEGORIES.find(c => c.slug === slug)
    return (fallback as Category) || null
  } catch {
    const fallback = DEFAULT_CATEGORIES.find(c => c.slug === slug)
    return (fallback as Category) || null
  }
}

export async function getSubcategoriesByCategoryId(categoryId: string): Promise<Subcategory[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('subcategories')
      .select('*')
      .eq('category_id', categoryId)
      .order('sort_order', { ascending: true })
    if (error || !data) return []
    return data
  } catch {
    return []
  }
}

export async function getProducts(options?: {
  categorySlug?: string
  featured?: boolean
  search?: string
  limit?: number
}): Promise<Product[]> {
  try {
    const supabase = await createClient()
    let query = supabase
      .from('products')
      .select('*, category:categories(*), product_images(*)')
      .eq('is_available', true)
      .order('display_order', { ascending: true })

    if (options?.featured) query = query.eq('is_featured', true)
    if (options?.search) query = query.ilike('name', `%${options.search}%`)
    if (options?.categorySlug) {
      const categories = await getCategories()
      const cat =
        categories.find(c => c.slug === options.categorySlug) ||
        (options.categorySlug === 'doors'
          ? categories.find(c => c.slug === 'sagwan-furniture')
          : undefined)
      if (cat) query = query.eq('category_id', cat.id)
    }
    if (options?.limit) query = query.limit(options.limit)

    const { data, error } = await query
    if (error || !data) return []
    return data.map(p => ({
      ...p,
      category:
        p.category && typeof p.category === 'object'
          ? normalizeCategoryDisplay(p.category as Category)
          : p.category,
    }))
  } catch { return [] }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*), product_images(*)')
      .eq('slug', slug).single()
    if (error || !data) return null
    return data
  } catch { return null }
}

export async function getProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('projects').select('*').order('created_at', { ascending: false })
    if (error || !data) return []
    return data
  } catch { return [] }
}
