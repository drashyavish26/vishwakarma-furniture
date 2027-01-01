import { Metadata } from 'next'
import Link from 'next/link'
import { getProducts, getCategories, getSiteSettings } from '@/lib/data'
import { ProductCatalogueGrid } from '@/components/ui/ProductCatalogueGrid'
import { Search } from 'lucide-react'

export const metadata: Metadata = { title: 'All Products' }

interface PageProps {
  searchParams?: { category?: string; search?: string }
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = searchParams || {}
  const [products, categories, settings] = await Promise.all([
    getProducts({ categorySlug: params.category, search: params.search }),
    getCategories(),
    getSiteSettings(),
  ])

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
            Catalog
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-2">Our Products</h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl">
            Discover our complete range of handcrafted Sagwan wood furniture and comfort mattresses.
          </p>
        </div>
      </div>

      <div className="section-container py-8 md:py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <form method="GET" action="/products" className="flex gap-2 w-full lg:w-auto">
            {params.category && <input type="hidden" name="category" value={params.category} />}
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500 pointer-events-none" />
              <input
                name="search"
                defaultValue={params.search}
                placeholder="Search sofas, beds, mattresses..."
                aria-label="Search products"
                className="admin-input pl-9"
              />
            </div>
            <button type="submit" className="btn-primary px-4 py-2.5 text-sm whitespace-nowrap">
              Search
            </button>
          </form>

          <div className="flex gap-2 flex-wrap">
            <Link
              href="/products"
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm border whitespace-nowrap transition-all duration-300 ease-out ${
                !params.category
                  ? 'bg-[#14110E] text-[#F7F4EF] border-[#14110E]'
                  : 'bg-white border-stone-300 text-[#14110E] hover:border-[#8B6730]'
              }`}
            >
              All
            </Link>
            {categories.map(cat => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm border whitespace-nowrap transition-all duration-300 ease-out ${
                  params.category === cat.slug
                    ? 'bg-[#14110E] text-[#F7F4EF] border-[#14110E]'
                    : 'bg-white border-stone-300 text-[#14110E] hover:border-[#8B6730]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white border border-stone-300 rounded-sm shadow-md shadow-[#14110E]/10 text-center py-16 px-6 max-w-lg mx-auto my-8">
            <p className="font-serif text-2xl text-[#14110E] mb-2">No matching products found</p>
            <p className="text-stone-600 text-sm mb-6 leading-relaxed">
              Try clearing your search term or selecting another furniture category.
            </p>
            <Link href="/products" className="btn-primary whitespace-nowrap">
              Reset Filters
            </Link>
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
