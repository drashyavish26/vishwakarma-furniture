'use client'
import { useState, useMemo, useRef, useEffect } from 'react'
import { Product, Subcategory } from '@/types'
import { formatPrice, generateWhatsAppUrl } from '@/lib/utils'
import { ProductCard, buildProductWhatsAppUrl } from './ProductCard'
import { ImageLightbox, LightboxItem } from './ImageLightbox'
import { ArrowRight, Layers, MessageCircle } from 'lucide-react'

interface ProductCatalogueGridProps {
  products: Product[]
  whatsapp: string
  categoryName?: string
  subcategories?: Subcategory[]
  initialSubcategorySlug?: string
  dark?: boolean
}

function formatAllCategoryLabel(categoryName?: string): string {
  if (!categoryName) return 'View All'
  const lower = categoryName.toLowerCase()
  if (lower.includes('sofa')) return 'All Sofas'
  if (lower.includes('bed')) return 'All Beds'
  if (lower.includes('door')) return 'All Doors'
  return `All ${categoryName}`
}

export function ProductCatalogueGrid({
  products,
  whatsapp,
  categoryName,
  subcategories = [],
  initialSubcategorySlug,
  dark = false,
}: ProductCatalogueGridProps) {
  const validInitialSlug =
    initialSubcategorySlug && subcategories.some(s => s.slug === initialSubcategorySlug)
      ? initialSubcategorySlug
      : 'all'

  const [selectedSubSlug, setSelectedSubSlug] = useState<string>(validInitialSlug)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [currentPageUrl, setCurrentPageUrl] = useState('')
  const gridRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setCurrentPageUrl(window.location.href)
  }, [selectedSubSlug])

  const handleSelectSubcategory = (slug: string) => {
    setSelectedSubSlug(slug)
    setLightboxIndex(null)

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (slug === 'all') {
        url.searchParams.delete('sub')
      } else {
        url.searchParams.set('sub', slug)
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      setCurrentPageUrl(url.href)
    }

    if (gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Compute item counts and preview image (subcategory.image_url first, fallback to first product image)
  const subcategoryStats = useMemo(() => {
    const map = new Map<string, { count: number; previewImage: string | null }>()
    for (const sub of subcategories) {
      map.set(sub.id, { count: 0, previewImage: sub.image_url || null })
    }
    for (const p of products) {
      if (!p.subcategory_id || !map.has(p.subcategory_id)) continue
      const entry = map.get(p.subcategory_id)!
      entry.count += 1
      if (!entry.previewImage && p.product_images && p.product_images.length > 0) {
        const sorted = [...p.product_images].sort((a, b) => {
          if (a.is_primary) return -1
          if (b.is_primary) return 1
          return a.display_order - b.display_order
        })
        entry.previewImage = sorted[0]?.image_url || null
      }
    }
    return map
  }, [products, subcategories])

  const activeSubcategory = useMemo(
    () => subcategories.find(s => s.slug === selectedSubSlug) || null,
    [subcategories, selectedSubSlug]
  )

  const filteredProducts = useMemo(() => {
    if (!activeSubcategory) return products
    return products.filter(p => p.subcategory_id === activeSubcategory.id)
  }, [products, activeSubcategory])

  const cleanWhatsApp = whatsapp.replace(/\D/g, '')
  const hasValidWhatsApp = cleanWhatsApp.length >= 10
  const customWhatsAppUrl = hasValidWhatsApp
    ? generateWhatsAppUrl(
        whatsapp,
        activeSubcategory
          ? `custom ${activeSubcategory.name}`
          : categoryName
            ? `custom ${categoryName}`
            : 'custom furniture design'
      )
    : '/contact'

  const { lightboxItems, productToLightboxIdx } = useMemo(() => {
    const items: LightboxItem[] = []
    const indexMap = new Map<string, number>()

    filteredProducts.forEach(product => {
      const primaryImage = product.product_images?.find(img => img.is_primary) || product.product_images?.[0]
      if (!primaryImage) return

      const cleanName = product.name?.trim() || null
      const catLabel =
        product.category && typeof product.category === 'object'
          ? product.category.name
          : typeof product.category === 'string'
            ? product.category
            : null

      indexMap.set(product.id, items.length)
      items.push({
        id: product.id,
        imageUrl: primaryImage.image_url,
        title: cleanName,
        categoryName: catLabel,
        priceLabel: product.price ? formatPrice(product.price) : 'Price on Request',
        whatsappUrl: hasValidWhatsApp
          ? buildProductWhatsAppUrl(whatsapp, product, primaryImage.image_url, currentPageUrl)
          : '/contact',
      })
    })

    return { lightboxItems: items, productToLightboxIdx: indexMap }
  }, [filteredProducts, whatsapp, hasValidWhatsApp, currentPageUrl])

  return (
    <>
      {subcategories.length > 0 && (
        <div
          role="tablist"
          aria-label="Choose a collection style"
          className="grid grid-cols-3 gap-2 md:gap-3 mb-7 md:mb-9"
        >
          {subcategories.map(sub => {
            const stats = subcategoryStats.get(sub.id) || {
              count: 0,
              previewImage: sub.image_url || null,
            }
            const isActive = selectedSubSlug === sub.slug
            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectSubcategory(sub.slug)}
                className={`group relative h-36 sm:h-48 md:h-56 w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#14110E] text-left border transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F] ${
                  isActive
                    ? 'border-[#C59B5F] ring-2 ring-[#C59B5F] shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_28px_rgba(197,155,95,0.3)]'
                    : 'border-[#C59B5F]/40 shadow-lg shadow-black/40 hover:border-[#C59B5F]/80'
                }`}
              >
                {/* Background image or luxury dark-to-gold fallback positioned absolutely so it never pushes text out */}
                {stats.previewImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={stats.previewImage}
                    alt={sub.name}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#2B2118] via-[#18130F] to-[#0E0B09]">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,155,95,0.28),transparent_65%)]"
                    />
                  </div>
                )}

                {/* Smooth dark-to-gold bottom gradient */}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0B0A08]/95 via-[#0B0A08]/45 to-transparent" />

                {/* Always-visible card title, count & gold Explore cue */}
                <div className="relative z-20 h-full flex flex-col justify-end p-2.5 sm:p-4 md:p-6">
                  <p className="text-[10px] sm:text-xs font-medium text-stone-300 tabular-slashed mb-0.5 truncate">
                    {stats.count} Design{stats.count !== 1 ? 's' : ''}
                  </p>
                  <h2 className="font-serif text-xs sm:text-lg md:text-2xl font-semibold text-[#F7F4EF] leading-tight mb-1 truncate">
                    {sub.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-medium text-[#C59B5F] whitespace-nowrap">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0 group-hover:translate-x-0.5 transition-transform duration-300 ease-out" />
                  </span>
                </div>
              </button>
            )
          })}

          {/* Block 3: Show All in sleek black-and-gold frame */}
          <button
            type="button"
            role="tab"
            aria-selected={selectedSubSlug === 'all'}
            onClick={() => handleSelectSubcategory('all')}
            className={`group relative h-36 sm:h-48 md:h-56 w-full rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-br from-[#231B14] via-[#14110E] to-[#0B0A08] text-left border transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F] ${
              selectedSubSlug === 'all'
                ? 'border-[#C59B5F] ring-2 ring-[#C59B5F] shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_28px_rgba(197,155,95,0.3)]'
                : 'border-[#C59B5F]/40 shadow-lg shadow-black/40 hover:border-[#C59B5F]/80'
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,155,95,0.30),transparent_65%)]"
            />
            <div className="relative z-20 h-full flex flex-col justify-between p-2.5 sm:p-4 md:p-6">
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#C59B5F]/15 border border-[#C59B5F]/45 flex items-center justify-center text-[#C59B5F]">
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-stone-300 tabular-slashed mb-0.5 truncate">
                  {products.length} Total
                </p>
                <h2 className="font-serif text-xs sm:text-lg md:text-2xl font-semibold text-[#F7F4EF] leading-tight mb-1 truncate">
                  {formatAllCategoryLabel(categoryName)}
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-medium text-[#C59B5F] whitespace-nowrap">
                  <span>Show All</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0 group-hover:translate-x-0.5 transition-transform duration-300 ease-out" />
                </span>
              </div>
            </div>
          </button>
        </div>
      )}

      <div ref={gridRef} className="scroll-mt-24">
        {subcategories.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
            <p className={`text-xs sm:text-sm tabular-slashed ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
              Showing {filteredProducts.length} item{filteredProducts.length !== 1 ? 's' : ''}
              {activeSubcategory ? ` in ${activeSubcategory.name}` : ''} — Tap any photo to zoom
            </p>
            <a
              href={customWhatsAppUrl}
              target={hasValidWhatsApp ? '_blank' : undefined}
              rel={hasValidWhatsApp ? 'noopener noreferrer' : undefined}
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-300 ease-out ${
                dark ? 'text-[#C59B5F] hover:text-[#F7F4EF]' : 'text-[#8B6730] hover:text-[#14110E]'
              }`}
            >
              <MessageCircle className="w-4 h-4 flex-shrink-0" />
              <span>Need a custom size or design? Chat on WhatsApp →</span>
            </a>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div
            className={`rounded-sm text-center py-14 px-6 max-w-lg mx-auto border ${
              dark
                ? 'bg-[#14110E] border-[#C59B5F]/30 shadow-xl shadow-black/50'
                : 'bg-white border-stone-300 shadow-md shadow-[#14110E]/10'
            }`}
          >
            <p className={`font-serif text-xl mb-2 ${dark ? 'text-[#F7F4EF]' : 'text-[#14110E]'}`}>
              No items in {activeSubcategory?.name || 'this selection'} yet
            </p>
            <p className={`text-sm mb-6 leading-relaxed ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
              We also build custom {activeSubcategory?.name || categoryName || 'furniture'} pieces to your dimensions. View all designs or enquire directly on WhatsApp.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {selectedSubSlug !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectSubcategory('all')}
                  className="btn-primary whitespace-nowrap"
                >
                  Show All Items
                </button>
              )}
              <a
                href={customWhatsAppUrl}
                target={hasValidWhatsApp ? '_blank' : undefined}
                rel={hasValidWhatsApp ? 'noopener noreferrer' : undefined}
                className="btn-whatsapp whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                <span>Request Custom Design</span>
              </a>
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${
              dark ? 'gap-4 sm:gap-2' : 'gap-4 sm:gap-4'
            }`}
          >
            {filteredProducts.map(product => {
              const lbIdx = productToLightboxIdx.get(product.id)
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsapp={whatsapp}
                  dark={dark}
                  onOpenLightbox={lbIdx !== undefined ? () => setLightboxIndex(lbIdx) : undefined}
                />
              )
            })}
          </div>
        )}
      </div>

      <ImageLightbox
        items={lightboxItems}
        initialIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  )
}
