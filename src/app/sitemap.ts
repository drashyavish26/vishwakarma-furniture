import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'
import { DEFAULT_CATEGORIES } from '@/lib/utils'

const SITE_URL = 'https://vishwakarma-furniture-ichhawar.vercel.app'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/our-work`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ]

  let categorySlugs: { slug: string; lastModified: Date }[] = DEFAULT_CATEGORIES.map(c => ({
    slug: c.slug,
    lastModified: now,
  }))
  let productSlugs: { slug: string; lastModified: Date }[] = []

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey)
      const [{ data: categories }, { data: products }] = await Promise.all([
        supabase.from('categories').select('slug, created_at').order('display_order', { ascending: true }),
        supabase.from('products').select('slug, created_at').eq('is_available', true),
      ])

      if (categories && categories.length > 0) {
        categorySlugs = categories
          .filter(c => Boolean(c.slug))
          .map(c => ({
            slug: c.slug,
            lastModified: c.created_at ? new Date(c.created_at) : now,
          }))
      }

      if (products && products.length > 0) {
        productSlugs = products
          .filter(p => Boolean(p.slug))
          .map(p => ({
            slug: p.slug,
            lastModified: p.created_at ? new Date(p.created_at) : now,
          }))
      }
    } catch {
      // Fall back cleanly to static routes + default category slugs
    }
  }

  const seenUrls = new Set(staticRoutes.map(r => r.url))
  const dynamicRoutes: MetadataRoute.Sitemap = []

  for (const cat of categorySlugs) {
    const url = `${SITE_URL}/categories/${cat.slug}`
    if (!seenUrls.has(url)) {
      seenUrls.add(url)
      dynamicRoutes.push({
        url,
        lastModified: cat.lastModified,
        changeFrequency: 'weekly',
        priority: 0.85,
      })
    }
  }

  for (const prod of productSlugs) {
    const url = `${SITE_URL}/products/${prod.slug}`
    if (!seenUrls.has(url)) {
      seenUrls.add(url)
      dynamicRoutes.push({
        url,
        lastModified: prod.lastModified,
        changeFrequency: 'weekly',
        priority: 0.75,
      })
    }
  }

  return [...staticRoutes, ...dynamicRoutes]
}
