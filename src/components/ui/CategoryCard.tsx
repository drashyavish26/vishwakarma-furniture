import Image from 'next/image'
import Link from 'next/link'
import { Category } from '@/types'
import { ArrowRight } from 'lucide-react'

const CATEGORY_ICONS: Record<string, string> = {
  'cupboards': '🗄️',
  'sofa-sets': '🛋️',
  'wooden-beds': '🛏️',
  'doors': '🚪',
  'sagwan-furniture': '🪵',
  'dining-tables': '🍽️',
  'sofa-fabrics': '🧵',
  'mattresses': '😴',
  'customized-furniture': '✏️',
  'other-furniture': '🏠',
}

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group block h-full rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"
    >
      <div className="relative aspect-square rounded-sm overflow-hidden bg-[#EFEAE2] border border-stone-300 shadow-md shadow-[#14110E]/10 card-hover">
        {category.image_url ? (
          <Image
            src={category.image_url}
            alt={category.name}
            fill
            loading="lazy"
            decoding="async"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F4EF] to-[#EFEAE2]">
            <span className="text-4xl sm:text-5xl mb-3" aria-hidden="true">
              {CATEGORY_ICONS[category.slug] || '🪑'}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#14110E]/90 via-[#14110E]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="font-serif text-[#F7F4EF] text-base sm:text-lg font-semibold leading-snug">
            {category.name}
          </h3>
          <div className="flex items-center gap-1.5 text-[#D4B07A] text-xs sm:text-sm font-medium mt-1 transition-all duration-300 ease-out">
            <span className="whitespace-nowrap">Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 group-hover:translate-x-0.5 transition-transform duration-300 ease-out" />
          </div>
        </div>
      </div>
    </Link>
  )
}
