'use client'
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { Category } from '@/types'
import { ArrowRight, ChevronLeft, ChevronRight, Layers, LayoutGrid } from 'lucide-react'

const CATEGORY_ICONS: Record<string, string> = {
  'sofa-sets': '🛋️',
  'wooden-beds': '🛏️',
  'sagwan-furniture': '🪵',
  'dining-tables': '🍽️',
  'sofa-fabrics': '🧵',
  'mattresses': '😴',
  'customized-furniture': '✏️',
  'other-furniture': '🏠',
}

interface CategoryCardStackProps {
  categories: Category[]
}

export function CategoryCardStack({ categories }: CategoryCardStackProps) {
  const items = useMemo(() => categories.slice(0, 6), [categories])

  const [activeIndex, setActiveIndex] = useState(0)
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck')
  const [isPaused, setIsPaused] = useState(false)
  const [dragDeltaX, setDragDeltaX] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const deckRef = useRef<HTMLDivElement | null>(null)
  const pointerStateRef = useRef({
    isDown: false,
    hasDragged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    suppressClickUntil: 0,
  })
  const lastWheelTimeRef = useRef(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const goNext = useCallback(() => {
    if (items.length <= 1) return
    setActiveIndex(i => (i + 1) % items.length)
  }, [items.length])

  const goPrev = useCallback(() => {
    if (items.length <= 1) return
    setActiveIndex(i => (i - 1 + items.length) % items.length)
  }, [items.length])

  // Auto-cycle gently every 3.8s when not hovered/paused
  useEffect(() => {
    if (viewMode !== 'deck' || isPaused || prefersReducedMotion || items.length <= 1) return
    const timer = window.setInterval(goNext, 3800)
    return () => window.clearInterval(timer)
  }, [viewMode, isPaused, prefersReducedMotion, items.length, goNext])

  // Scroll-wheel navigation when hovering over the card deck
  useEffect(() => {
    const el = deckRef.current
    if (!el || viewMode !== 'deck') return

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX)
      const absY = Math.abs(e.deltaY)
      const primaryDelta = absX > absY ? e.deltaX : e.deltaY

      if (Math.abs(primaryDelta) < 15) return
      e.preventDefault()

      const now = Date.now()
      if (now - lastWheelTimeRef.current < 340) return
      lastWheelTimeRef.current = now

      if (primaryDelta > 0) goNext()
      else goPrev()
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [viewMode, goNext, goPrev])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerStateRef.current
    p.isDown = true
    p.hasDragged = false
    p.pointerId = e.pointerId
    p.startX = e.clientX
    p.startY = e.clientY
    setIsPaused(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerStateRef.current
    if (!p.isDown || e.pointerId !== p.pointerId) return

    const dx = e.clientX - p.startX
    const dy = e.clientY - p.startY

    if (!p.hasDragged && Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
      p.hasDragged = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (p.hasDragged) {
      setDragDeltaX(Math.max(-90, Math.min(90, dx)))
    }
  }

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerStateRef.current
    if (!p.isDown || e.pointerId !== p.pointerId) return
    p.isDown = false

    const dx = e.clientX - p.startX
    if (p.hasDragged) {
      p.suppressClickUntil = performance.now() + 260
      if (dx <= -34) {
        goNext()
      } else if (dx >= 34) {
        goPrev()
      }
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
      } catch {
        // Ignore release errors
      }
    }

    setDragDeltaX(0)
    setIsPaused(false)
  }

  if (items.length === 0) return null

  return (
    <section
      aria-label="Interactive Category Card Stack"
      className="relative bg-gradient-to-b from-[#14110E] via-[#191410] to-[#14110E] py-16 md:py-24 overflow-hidden"
    >
      <div className="section-container relative z-10">
        {/* Section Header + 3D Deck / Classic Grid Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-14">
          <div>
            <p className="text-[#C59B5F] text-xs font-semibold tracking-widest uppercase mb-2">
              Collections
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#F7F4EF] leading-tight">
              Explore Our Craft
            </h2>
          </div>

          <div className="inline-flex items-center rounded-sm border border-[#C59B5F]/35 bg-[#1C1611] p-1 shadow-md shadow-[#14110E]/30 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('deck')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-all duration-300 ease-out ${
                viewMode === 'deck'
                  ? 'bg-[#C59B5F] text-[#14110E]'
                  : 'text-stone-300 hover:text-[#F7F4EF]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 flex-shrink-0" />
              <span>3D Deck</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-all duration-300 ease-out ${
                viewMode === 'grid'
                  ? 'bg-[#C59B5F] text-[#14110E]'
                  : 'text-stone-300 hover:text-[#F7F4EF]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Classic Grid</span>
            </button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          /* Classic Grid View */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {items.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative aspect-[3/4] rounded-2xl border border-[#C59B5F]/40 overflow-hidden bg-[#1C1611] shadow-xl shadow-[#14110E]/40 transition-all duration-300 ease-out hover:border-[#C59B5F]"
              >
                {cat.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2A2118] to-[#14110E]">
                    <span className="text-4xl" aria-hidden="true">
                      {CATEGORY_ICONS[cat.slug] || '🪑'}
                    </span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110E]/90 via-[#14110E]/20 to-transparent" />
                <span className="absolute top-3 left-3 text-[11px] font-medium text-[#C59B5F] tabular-slashed bg-[#14110E]/75 px-2 py-0.5 rounded-full border border-[#C59B5F]/35">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-serif text-sm sm:text-base font-semibold text-[#F7F4EF] leading-snug">
                    {cat.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          /* Interactive Receding Diagonal Perspective Card Stack */
          <div
            className="relative flex flex-col items-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              ref={deckRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              aria-label="Interactive category card stack. Drag, scroll, or click a card to browse."
              className="relative z-10 flex items-center justify-center pl-24 sm:pl-40 md:pl-52 py-6 sm:py-8 touch-pan-y select-none cursor-grab active:cursor-grabbing"
            >
              {/* Warm Golden Ambient Radial Backlight Glow behind the entire card stack */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-12 sm:-inset-16 -z-10 rounded-full bg-[radial-gradient(circle,rgba(197,155,95,0.42)_0%,rgba(168,130,74,0.22)_38%,rgba(197,155,95,0.06)_62%,transparent_78%)] blur-3xl"
              />

              {/* Diagonal Depth Deck Stage */}
              <div
                className="relative w-[220px] sm:w-[270px] md:w-[300px] aspect-[3/4] [--step-x:-38px] sm:[--step-x:-58px] md:[--step-x:-72px] [--step-y:-12px] sm:[--step-y:-16px]"
                style={{ perspective: '1200px' }}
              >
                {items.map((cat, idx) => {
                  const depth = (idx - activeIndex + items.length) % items.length
                  const isFront = depth === 0
                  const isVisibleBack = depth >= 1 && depth <= 3

                  let translateX = '0px'
                  let translateY = '0px'
                  let scale = 1
                  let opacity = 1
                  let brightness = 1
                  let zIndex = 30

                  if (isFront) {
                    translateX = `${dragDeltaX}px`
                    translateY = '0px'
                    scale = 1
                    opacity = 1
                    brightness = 1
                    zIndex = 30
                  } else if (isVisibleBack) {
                    translateX = `calc(var(--step-x) * ${depth})`
                    translateY = `calc(var(--step-y) * ${depth})`
                    scale = 1 - depth * 0.09
                    opacity = 1 - depth * 0.16
                    brightness = 1 - depth * 0.16
                    zIndex = 30 - depth * 5
                  } else {
                    translateX = `calc(var(--step-x) * 3.4)`
                    translateY = `calc(var(--step-y) * 3.4)`
                    scale = 0.68
                    opacity = 0
                    brightness = 0.45
                    zIndex = 5
                  }

                  const cardStyle: React.CSSProperties = {
                    transform: `translate3d(${translateX}, ${translateY}, 0) scale(${scale})`,
                    opacity,
                    zIndex,
                    filter: `brightness(${brightness})`,
                    pointerEvents: isFront || isVisibleBack ? 'auto' : 'none',
                    transitionDuration: isFront && dragDeltaX !== 0 ? '0ms' : '450ms',
                  }

                  const cardInner = (
                    <>
                      {cat.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          draggable={false}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2A2118] via-[#1C1611] to-[#14110E]">
                          <span className="text-5xl sm:text-6xl" aria-hidden="true">
                            {CATEGORY_ICONS[cat.slug] || '🪑'}
                          </span>
                        </div>
                      )}

                      {/* Soft dark bottom gradient */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110E]/90 via-[#14110E]/25 to-transparent" />

                      {/* Top-left subtle index badge */}
                      <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 px-2.5 py-0.5 rounded-full bg-[#14110E]/75 border border-[#C59B5F]/40 text-[11px] font-medium text-[#C59B5F] tabular-slashed backdrop-blur-sm">
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      {/* Bottom-left Category Name */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 z-10">
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#F7F4EF] leading-snug">
                          {cat.name}
                        </h3>
                        {isFront && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B5F] mt-1.5 whitespace-nowrap">
                            <span>View Collection</span>
                            <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                          </span>
                        )}
                      </div>
                    </>
                  )

                  if (isFront) {
                    return (
                      <Link
                        key={cat.id}
                        href={`/categories/${cat.slug}`}
                        onClick={e => {
                          if (performance.now() < pointerStateRef.current.suppressClickUntil) {
                            e.preventDefault()
                          }
                        }}
                        style={cardStyle}
                        className="absolute inset-0 rounded-2xl border border-[#C59B5F]/45 overflow-hidden bg-[#1C1611] shadow-2xl shadow-[#14110E]/50 transition-all ease-out block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"
                      >
                        {cardInner}
                      </Link>
                    )
                  }

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (performance.now() < pointerStateRef.current.suppressClickUntil) return
                        setActiveIndex(idx)
                      }}
                      aria-label={`Bring ${cat.name} to front`}
                      style={cardStyle}
                      className="absolute inset-0 rounded-2xl border border-[#C59B5F]/40 overflow-hidden bg-[#1C1611] shadow-xl shadow-[#14110E]/45 text-left transition-all ease-out hover:border-[#C59B5F]/75 cursor-pointer"
                    >
                      {cardInner}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Deck Controls Row */}
            <div className="mt-6 flex items-center justify-center gap-3 z-20">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous category card"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-[#C59B5F]/40 bg-[#1C1611] text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] transition-all duration-300 ease-out"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {items.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${cat.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ease-out ${
                      idx === activeIndex
                        ? 'w-6 bg-[#C59B5F]'
                        : 'w-1.5 bg-stone-500/70 hover:bg-stone-300'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next category card"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-[#C59B5F]/40 bg-[#1C1611] text-[#F7F4EF] hover:bg-[#C59B5F] hover:text-[#14110E] transition-all duration-300 ease-out"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-center text-xs text-stone-300 mt-3">
              Drag, scroll, or click any card to explore — tap the front card to open
            </p>
          </div>
        )}
      </div>

      {/* Soft fade at bottom into standard cream catalogue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F7F4EF] via-[#F7F4EF]/30 to-transparent"
      />
    </section>
  )
}
