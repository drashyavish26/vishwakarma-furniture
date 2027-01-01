import { Metadata } from 'next'
import { getCategoriesWithCoverFallback } from '@/lib/data'
import { CategoryCard } from '@/components/ui/CategoryCard'

export const metadata: Metadata = { title: 'Categories' }

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCoverFallback()
  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
            Collections
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-2">Categories</h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl">
            Browse our complete range of handcrafted furniture collections and comfort mattresses.
          </p>
        </div>
      </div>
      <div className="section-container py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 items-stretch">
          {categories.map(cat => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </div>
    </div>
  )
}
