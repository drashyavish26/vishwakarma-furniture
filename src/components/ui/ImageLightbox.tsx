'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, MessageCircle, RotateCcw } from 'lucide-react'

export interface LightboxItem {
  id: string
  imageUrl: string
  title?: string | null
  categoryName?: string | null
  priceLabel?: string | null
  whatsappUrl?: string | null
}

interface ImageLightboxProps {
  items: LightboxItem[]
  initialIndex: number
  isOpen: boolean
  onClose: () => void
}

export function ImageLightbox({ items, initialIndex, isOpen, onClose }: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)

  const gestureRef = useRef({
    panStartX: 0,
    panStartY: 0,
    baseOffsetX: 0,
    baseOffsetY: 0,
    touchStartX: 0,
    touchStartY: 0,
    pinchStartDist: 0,
    pinchStartScale: 1,
    lastTapTime: 0,
  })

  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex)
      setScale(1)
      setOffset({ x: 0, y: 0 })
    }
  }, [isOpen, initialIndex])

  const resetZoom = useCallback(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  const goPrev = useCallback(() => {
    if (items.length <= 1) return
    setCurrentIndex(i => (i - 1 + items.length) % items.length)
    resetZoom()
  }, [items.length, resetZoom])

  const goNext = useCallback(() => {
    if (items.length <= 1) return
    setCurrentIndex(i => (i + 1) % items.length)
    resetZoom()
  }, [items.length, resetZoom])

  const zoomIn = useCallback(() => {
    setScale(s => Math.min(3, +(s + 0.5).toFixed(2)))
  }, [])

  const zoomOut = useCallback(() => {
    setScale(s => {
      const next = Math.max(1, +(s - 0.5).toFixed(2))
      if (next <= 1) setOffset({ x: 0, y: 0 })
      return next
    })
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === '+' || e.key === '=') zoomIn()
      else if (e.key === '-') zoomOut()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, goPrev, goNext, zoomIn, zoomOut])

  if (!isOpen || items.length === 0) return null

  const currentItem = items[currentIndex] || items[0]
  if (!currentItem) return null

  const toggleDoubleTapZoom = () => {
    if (scale > 1) {
      resetZoom()
    } else {
      setScale(2)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (scale <= 1) return
    e.preventDefault()
    setIsPanning(true)
    gestureRef.current.panStartX = e.clientX
    gestureRef.current.panStartY = e.clientY
    gestureRef.current.baseOffsetX = offset.x
    gestureRef.current.baseOffsetY = offset.y
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning || scale <= 1) return
    setOffset({
      x: gestureRef.current.baseOffsetX + (e.clientX - gestureRef.current.panStartX),
      y: gestureRef.current.baseOffsetY + (e.clientY - gestureRef.current.panStartY),
    })
  }

  const handleMouseUp = () => {
    setIsPanning(false)
  }

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX
    const dy = touches[0].clientY - touches[1].clientY
    return Math.hypot(dx, dy)
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      gestureRef.current.pinchStartDist = getTouchDistance(e.touches)
      gestureRef.current.pinchStartScale = scale
    } else if (e.touches.length === 1) {
      const now = Date.now()
      if (now - gestureRef.current.lastTapTime < 280) {
        toggleDoubleTapZoom()
        gestureRef.current.lastTapTime = 0
        return
      }
      gestureRef.current.lastTapTime = now
      gestureRef.current.touchStartX = e.touches[0].clientX
      gestureRef.current.touchStartY = e.touches[0].clientY
      gestureRef.current.panStartX = e.touches[0].clientX
      gestureRef.current.panStartY = e.touches[0].clientY
      gestureRef.current.baseOffsetX = offset.x
      gestureRef.current.baseOffsetY = offset.y
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && gestureRef.current.pinchStartDist > 0) {
      const dist = getTouchDistance(e.touches)
      const nextScale = Math.max(1, Math.min(3.5, gestureRef.current.pinchStartScale * (dist / gestureRef.current.pinchStartDist)))
      setScale(nextScale)
      if (nextScale <= 1.05) setOffset({ x: 0, y: 0 })
    } else if (e.touches.length === 1 && scale > 1) {
      setOffset({
        x: gestureRef.current.baseOffsetX + (e.touches[0].clientX - gestureRef.current.panStartX),
        y: gestureRef.current.baseOffsetY + (e.touches[0].clientY - gestureRef.current.panStartY),
      })
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 0 && scale <= 1.05 && e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - gestureRef.current.touchStartX
      const dy = e.changedTouches[0].clientY - gestureRef.current.touchStartY
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx > 0) goPrev()
        else goNext()
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentItem.title || currentItem.categoryName || 'Furniture image preview'}
      className="fixed inset-0 z-50 bg-[#14110E]/95 md:backdrop-blur-sm flex flex-col justify-between select-none"
      onClick={onClose}
    >
      {/* Top Bar Controls */}
      <div
        className="relative z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-b border-[#C59B5F]/20 bg-[#14110E]/80"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium text-[#C59B5F] tabular-slashed whitespace-nowrap">
            {String(currentIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
          {(currentItem.title || currentItem.categoryName) && (
            <span className="text-xs sm:text-sm text-[#F7F4EF] font-medium truncate">
              {currentItem.title || currentItem.categoryName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= 1}
            aria-label="Zoom out"
            className="p-2 rounded-sm border border-[#C59B5F]/30 text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-stone-300 font-medium px-1.5 tabular-slashed min-w-[3rem] text-center">
            {scale.toFixed(1)}x
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= 3}
            aria-label="Zoom in"
            className="p-2 rounded-sm border border-[#C59B5F]/30 text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {scale > 1 && (
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Reset zoom"
              className="p-2 rounded-sm border border-[#C59B5F]/30 text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="ml-1 p-2 rounded-sm border border-[#C59B5F]/40 bg-[#1C1611] text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] transition-all duration-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Centered High-Res Image Viewport */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden p-3 sm:p-8"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              goPrev()
            }}
            aria-label="Previous image"
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-[#14110E]/80 border border-[#C59B5F]/40 text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] shadow-lg transition-all duration-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`relative max-w-full max-h-full flex items-center justify-center ${
            scale > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
          }`}
          onClick={e => e.stopPropagation()}
          onDoubleClick={toggleDoubleTapZoom}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentItem.imageUrl}
            alt={currentItem.title || currentItem.categoryName || 'Furniture showcase image'}
            draggable={false}
            className="max-h-[75svh] max-w-[92vw] sm:max-w-[82vw] w-auto h-auto object-contain rounded-sm shadow-2xl shadow-black/60 transition-transform duration-150 ease-out"
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            }}
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              goNext()
            }}
            aria-label="Next image"
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-[#14110E]/80 border border-[#C59B5F]/40 text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] shadow-lg transition-all duration-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Info & WhatsApp Bar */}
      <div
        className="relative z-20 flex items-center justify-between gap-4 px-4 py-3 sm:px-6 border-t border-[#C59B5F]/20 bg-[#14110E]/85"
        onClick={e => e.stopPropagation()}
      >
        <div className="min-w-0">
          {currentItem.categoryName && (
            <p className="text-[11px] font-medium text-[#C59B5F] uppercase tracking-wider truncate">
              {currentItem.categoryName}
            </p>
          )}
          <p className="text-xs sm:text-sm text-stone-300 tabular-slashed truncate">
            {currentItem.priceLabel || 'Double-tap or use + / - to zoom'}
          </p>
        </div>

        {currentItem.whatsappUrl && (
          <a
            href={currentItem.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp text-xs px-4 py-2 whitespace-nowrap flex-shrink-0"
          >
            <MessageCircle className="w-4 h-4 flex-shrink-0" />
            <span>Enquire on WhatsApp</span>
          </a>
        )}
      </div>
    </div>
  )
}
