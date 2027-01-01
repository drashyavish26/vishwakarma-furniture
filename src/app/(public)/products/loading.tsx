import { ProductCardSkeleton } from '@/components/ui/LoadingSkeleton'

export default function ProductsLoading() {
  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <div className="skeleton h-4 w-20 mb-2" />
          <div className="skeleton h-9 w-48 mb-2" />
          <div className="skeleton h-5 w-80 max-w-full" />
        </div>
      </div>
      <div className="section-container py-8 md:py-10">
        <div className="flex flex-wrap gap-3 mb-8">
          <div className="skeleton h-10 w-64" />
          <div className="skeleton h-10 w-20" />
          <div className="skeleton h-10 w-28" />
          <div className="skeleton h-10 w-28" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
