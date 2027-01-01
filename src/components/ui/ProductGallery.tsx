'use client'
import { useState, useMemo } from 'react'
import Image from 'next/image'
import { ProductImage } from '@/types'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { ImageLightbox, LightboxItem } from './ImageLightbox'

interface ProductGalleryProps {
  images: ProductImage[]
  productName: string
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const lightboxItems: LightboxItem[] = useMemo(
    () =>
      images.map((img, idx) => ({
        id: img.id || `img-${idx}`,
        imageUrl: img.image_url,
        title: productName,
      })),
    [images, productName]
  )

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-[#EFEAE2] border border-stone-300 rounded-sm flex items-center justify-center shadow-md shadow-[#14110E]/10">
        <span className="text-stone-600 font-serif italic text-base">No image available</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div
        onClick={() => setLightboxOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setLightboxOpen(true)
          }
        }}
        aria-label={`Open full-screen preview for ${productName}`}
        className="relative aspect-square bg-[#EFEAE2] border border-stone-300 rounded-sm overflow-hidden group shadow-md shadow-[#14110E]/10 cursor-zoom-in"
      >
        <Image
          src={images[activeIdx].image_url}
          alt={productName}
          fill
          className="object-cover transition-all duration-300 ease-out"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 p-2 rounded-full bg-[#14110E]/75 text-[#F7F4EF] border border-[#C59B5F]/35 opacity-80 group-hover:opacity-100 transition-opacity"
        >
          <Maximize2 className="w-4 h-4" />
        </span>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                setActiveIdx(i => (i - 1 + images.length) % images.length)
              }}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#F7F4EF]/90 hover:bg-white p-2 rounded-full border border-stone-300 shadow-md shadow-[#14110E]/15 transition-all duration-300 ease-out"
            >
              <ChevronLeft className="w-5 h-5 text-[#14110E]" />
            </button>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                setActiveIdx(i => (i + 1) % images.length)
              }}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#F7F4EF]/90 hover:bg-white p-2 rounded-full border border-stone-300 shadow-md shadow-[#14110E]/15 transition-all duration-300 ease-out"
            >
              <ChevronRight className="w-5 h-5 text-[#14110E]" />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              type="button"
              key={img.id}
              onClick={() => setActiveIdx(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              className={`relative w-16 h-16 flex-shrink-0 rounded-sm overflow-hidden border transition-all duration-300 ease-out ${
                idx === activeIdx
                  ? 'border-[#C59B5F] ring-2 ring-[#C59B5F]/60'
                  : 'border-stone-300 opacity-75 hover:opacity-100'
              }`}
            >
              <Image src={img.image_url} alt={`${productName} ${idx + 1}`} fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}

      <ImageLightbox
        items={lightboxItems}
        initialIndex={activeIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  )
}
