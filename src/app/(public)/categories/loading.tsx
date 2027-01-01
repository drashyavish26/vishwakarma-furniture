import { CategoryCardSkeleton } from '@/components/ui/LoadingSkeleton'

export default function CategoriesLoading() {
  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <div className="skeleton h-4 w-24 mb-2" />
          <div className="skeleton h-9 w-48 mb-2" />
          <div className="skeleton h-5 w-72 max-w-full" />
        </div>
      </div>
      <div className="section-container py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
