'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Product } from '@/types'
import { buildWhatsAppInquiryUrl, formatPrice } from '@/lib/utils'
import { MessageCircle } from 'lucide-react'

interface ProductCardProps {
  product: Product
  whatsapp?: string
  onOpenLightbox?: () => void
  dark?: boolean
}

export function buildProductWhatsAppUrl(
  whatsapp: string,
  product: Product,
  imageUrl?: string,
  pageUrl?: string
): string {
  const cleanName = product.name?.trim() || undefined
  const catName =
    product.category && typeof product.category === 'object'
      ? product.category.name
      : typeof product.category === 'string'
        ? product.category
        : undefined

  return buildWhatsAppInquiryUrl({
    whatsapp,
    productName: cleanName,
    categoryName: catName,
    pageUrl,
    imageUrl,
  })
}

export function ProductCard({ product, whatsapp = '919876543210', onOpenLightbox, dark = false }: ProductCardProps) {
  const [currentPageUrl, setCurrentPageUrl] = useState('')

  useEffect(() => {
    setCurrentPageUrl(window.location.href)
  }, [])

  const primaryImage = product.product_images?.find(img => img.is_primary) || product.product_images?.[0]
  const cleanName = product.name?.trim() || ''
  const categoryName =
    product.category && typeof product.category === 'object'
      ? product.category.name
      : typeof product.category === 'string'
        ? product.category
        : ''

  const cleanWhatsApp = whatsapp.replace(/\D/g, '')
  const hasValidWhatsApp = cleanWhatsApp.length >= 10
  const whatsappUrl = hasValidWhatsApp
    ? buildProductWhatsAppUrl(whatsapp, product, primaryImage?.image_url, currentPageUrl)
    : '/contact'

  const priceLabel = product.price ? formatPrice(product.price) : 'Price on Request'
  const subtitleParts = [categoryName, priceLabel].filter(Boolean)
  const altText = cleanName || categoryName || 'Handcrafted furniture photo'

  return (
    <article
      onClick={() => {
        if (primaryImage && onOpenLightbox) {
          onOpenLightbox()
        }
      }}
      onKeyDown={e => {
        if ((e.key === 'Enter' || e.key === ' ') && primaryImage && onOpenLightbox) {
          e.preventDefault()
          onOpenLightbox()
        }
      }}
      role={primaryImage && onOpenLightbox ? 'button' : undefined}
      tabIndex={primaryImage && onOpenLightbox ? 0 : undefined}
      aria-label={primaryImage && onOpenLightbox ? `View ${altText} in full screen` : undefined}
      className={`group relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F] ${
        dark
          ? 'rounded-sm bg-[#14110E] border border-[#241F1A] shadow-lg shadow-black/40'
          : 'rounded-sm bg-[#EFEAE2] border border-stone-300 shadow-md shadow-[#14110E]/10'
      } ${primaryImage && onOpenLightbox ? 'cursor-zoom-in' : ''}`}
    >
      {primaryImage ? (
        <Image
          src={primaryImage.image_url}
          alt={altText}
          fill
          loading="lazy"
          decoding="async"
          className="object-cover w-full h-full group-hover:scale-[1.03] transition-transform duration-300 ease-out"
          sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#EFEAE2]">
          <span className="text-stone-600 text-xs font-serif italic">Image Coming Soon</span>
        </div>
      )}

      {/* Soft dark bottom gradient for crisp compact label & WhatsApp button */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110E]/85 via-[#14110E]/15 to-transparent" />

      {/* Compact 0.6x overlay text at bottom-left */}
      {(cleanName || subtitleParts.length > 0) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-3 pr-14 z-10">
          {cleanName && (
            <p className="text-[10px] sm:text-[11px] font-medium text-[#F7F4EF] leading-tight truncate">
              {cleanName}
            </p>
          )}
          {subtitleParts.length > 0 && (
            <p className="text-[10px] sm:text-[11px] font-normal text-stone-200 leading-tight truncate tabular-slashed mt-0.5">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>
      )}

      {/* Circular WhatsApp Enquiry Icon Button (bottom-right) */}
      <a
        href={whatsappUrl}
        target={hasValidWhatsApp ? '_blank' : undefined}
        rel={hasValidWhatsApp ? 'noopener noreferrer' : undefined}
        onClick={e => {
          e.stopPropagation()
          if (hasValidWhatsApp) {
            e.currentTarget.href = buildProductWhatsAppUrl(
              whatsapp,
              product,
              primaryImage?.image_url,
              window.location.href
            )
          }
        }}
        onKeyDown={e => e.stopPropagation()}
        aria-label={`Enquire about ${altText} on WhatsApp`}
        title="Enquire on WhatsApp"
        className="absolute bottom-2.5 right-2.5 z-20 w-9 h-9 rounded-full inline-flex items-center justify-center bg-[#1E6B43] hover:bg-[#175535] text-[#F7F4EF] border border-[#C59B5F]/45 shadow-md shadow-[#14110E]/30 transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"
      >
        <MessageCircle className="w-4 h-4" />
      </a>
    </article>
  )
}
