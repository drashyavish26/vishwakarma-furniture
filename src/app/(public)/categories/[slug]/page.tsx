import { notFound } from 'next/navigation'
import { getCategoryBySlug, getProducts, getSiteSettings } from '@/lib/data'
import { ProductCatalogueGrid } from '@/components/ui/ProductCatalogueGrid'
import Link from 'next/link'

interface PageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps) {
  const cat = await getCategoryBySlug(params.slug)
  return { title: cat ? cat.name : 'Category Not Found' }
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = params
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()])
  if (!category) notFound()
  const products = await getProducts({ categorySlug: slug })

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <p className="text-stone-600 text-sm mb-2">
            <Link href="/categories" className="text-[#8B6730] font-medium hover:text-[#14110E] transition-colors duration-300 ease-out">
              Categories
            </Link>
            <span className="mx-2 text-stone-400">/</span>
            <span className="text-[#14110E] font-medium">{category.name}</span>
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-2">{category.name}</h1>
          {category.description && (
            <p className="text-stone-600 text-sm sm:text-base max-w-xl leading-relaxed">{category.description}</p>
          )}
        </div>
      </div>
      <div className="section-container py-10 md:py-12">
        {products.length === 0 ? (
          <div className="bg-white border border-stone-300 rounded-sm shadow-md shadow-[#14110E]/10 text-center py-16 px-6 max-w-lg mx-auto">
            <p className="font-serif text-2xl text-[#14110E] mb-2">No products in this category yet</p>
            <p className="text-stone-600 text-sm mb-6 leading-relaxed">
              We craft custom pieces in this category too. Browse all categories or reach out on WhatsApp for bespoke designs.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/categories" className="btn-primary whitespace-nowrap">
                Browse Categories
              </Link>
              <Link href="/contact" className="btn-secondary whitespace-nowrap">
                Request Custom Order
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-stone-600 text-sm mb-6 tabular-slashed">
              {products.length} item{products.length !== 1 ? 's' : ''} — Tap any photo to zoom
            </p>
            <ProductCatalogueGrid products={products} whatsapp={settings.whatsapp} />
          </>
        )}
      </div>
    </div>
  )
}
