'use client'
import { useState, useMemo } from 'react'
import { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { ProductCard, buildProductWhatsAppUrl } from './ProductCard'
import { ImageLightbox, LightboxItem } from './ImageLightbox'

interface ProductCatalogueGridProps {
  products: Product[]
  whatsapp: string
}

export function ProductCatalogueGrid({ products, whatsapp }: ProductCatalogueGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const cleanWhatsApp = whatsapp.replace(/\D/g, '')
  const hasValidWhatsApp = cleanWhatsApp.length >= 10

  const { lightboxItems, productToLightboxIdx } = useMemo(() => {
    const items: LightboxItem[] = []
    const indexMap = new Map<string, number>()

    products.forEach(product => {
      const primaryImage = product.product_images?.find(img => img.is_primary) || product.product_images?.[0]
      if (!primaryImage) return

      const cleanName = product.name?.trim() || null
      const categoryName =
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
        categoryName,
        priceLabel: product.price ? formatPrice(product.price) : 'Price on Request',
        whatsappUrl: hasValidWhatsApp
          ? buildProductWhatsAppUrl(whatsapp, product, primaryImage.image_url)
          : '/contact',
      })
    })

    return { lightboxItems: items, productToLightboxIdx: indexMap }
  }, [products, whatsapp, hasValidWhatsApp])

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {products.map(product => {
          const lbIdx = productToLightboxIdx.get(product.id)
          return (
            <ProductCard
              key={product.id}
              product={product}
              whatsapp={whatsapp}
              onOpenLightbox={lbIdx !== undefined ? () => setLightboxIndex(lbIdx) : undefined}
            />
          )
        })}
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
