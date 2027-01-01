import { notFound } from 'next/navigation'
import {
  getCategoryBySlug,
  getSubcategoriesByCategoryId,
  getProducts,
  getSiteSettings,
} from '@/lib/data'
import { ProductCatalogueGrid } from '@/components/ui/ProductCatalogueGrid'
import Link from 'next/link'

interface PageProps {
  params: { slug: string }
  searchParams?: { sub?: string }
}

export async function generateMetadata({ params }: PageProps) {
  const cat = await getCategoryBySlug(params.slug)
  return { title: cat ? cat.name : 'Category Not Found' }
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = params
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()])
  if (!category) notFound()

  const [products, subcategories] = await Promise.all([
    getProducts({ categorySlug: slug }),
    getSubcategoriesByCategoryId(category.id),
  ])

  // Pick hero background photo from category.image_url or first product image
  let heroImageUrl = category.image_url || null
  if (!heroImageUrl) {
    for (const p of products) {
      const primary = p.product_images?.find(img => img.is_primary) || p.product_images?.[0]
      if (primary?.image_url) {
        heroImageUrl = primary.image_url
        break
      }
    }
  }

  return (
    <div className="bg-[#0B0A08] text-[#F7F4EF] min-h-screen">
      {/* Full-Bleed Low-Key Lighting Hero Banner */}
      <div className="relative w-full min-h-[38vh] md:min-h-[45vh] overflow-hidden flex items-end bg-[#0B0A08]">
        {heroImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImageUrl}
            alt={category.name}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#231B14] via-[#14110E] to-[#0B0A08]" />
        )}

        {/* Low-key lighting charcoal vignette + bottom fade into #0B0A08 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(11,10,8,0.82)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A08] via-[#0B0A08]/65 to-[#0B0A08]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0A08] to-transparent"
        />

        <div className="relative z-20 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 md:py-14">
          <p className="text-stone-300 text-xs sm:text-sm mb-2">
            <Link
              href="/categories"
              className="text-[#C59B5F] font-medium hover:text-[#F7F4EF] transition-colors duration-300 ease-out"
            >
              Categories
            </Link>
            <span className="mx-2 text-stone-500">/</span>
            <span className="text-[#F7F4EF] font-medium">{category.name}</span>
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#F7F4EF] mb-2 leading-tight">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-stone-300 text-sm sm:text-base max-w-xl leading-relaxed">
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Tight Gallery Wall Container */}
      <div className="max-w-7xl mx-auto px-2 md:px-4 py-6 md:py-10">
        {products.length === 0 && subcategories.length === 0 ? (
          <div className="bg-[#14110E] border border-[#C59B5F]/30 rounded-sm shadow-xl shadow-black/50 text-center py-16 px-6 max-w-lg mx-auto">
            <p className="font-serif text-2xl text-[#F7F4EF] mb-2">No products in this category yet</p>
            <p className="text-stone-300 text-sm mb-6 leading-relaxed">
              We craft custom pieces in this category too. Browse all categories or reach out on WhatsApp for bespoke designs.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/categories" className="btn-primary whitespace-nowrap">
                Browse Categories
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap border border-[#C59B5F]/50 text-[#F7F4EF] font-semibold text-sm px-5 py-2.5 rounded-sm hover:bg-[#C59B5F] hover:text-[#14110E] transition-all duration-300 ease-out"
              >
                Request Custom Order
              </Link>
            </div>
          </div>
        ) : (
          <>
            {subcategories.length === 0 && (
              <p className="text-stone-300 text-xs sm:text-sm mb-4 px-1 tabular-slashed">
                {products.length} item{products.length !== 1 ? 's' : ''} — Tap any photo to zoom
              </p>
            )}
            <ProductCatalogueGrid
              products={products}
              whatsapp={settings.whatsapp}
              categoryName={category.name}
              subcategories={subcategories}
              initialSubcategorySlug={searchParams?.sub}
              dark
            />
          </>
        )}
      </div>
    </div>
  )
}
