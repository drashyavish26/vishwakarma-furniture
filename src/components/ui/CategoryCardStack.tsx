'use client'
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { Category } from '@/types'
import { ArrowRight, ChevronLeft, ChevronRight, Layers, LayoutGrid } from 'lucide-react'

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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

interface CategoryCardStackProps {
  categories: Category[]
}

export function CategoryCardStack({ categories }: CategoryCardStackProps) {
  const items = useMemo(() => categories.slice(0, 6), [categories])
  const total = items.length

  const [activeIndex, setActiveIndex] = useState(0)
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck')
  const [isHovered, setIsHovered] = useState(false)
  const [isGrabbing, setIsGrabbing] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const deckRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const wheelSettleTimerRef = useRef<number | null>(null)
  const scheduleTickRef = useRef<(() => void) | null>(null)

  const animRef = useRef({
    targetProgress: 0,
    currentProgress: 0,
    lastReportedIndex: 0,
    isDragging: false,
    hasDragged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    dragBaseProgress: 0,
    suppressClickUntil: 0,
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const goToIndex = useCallback(
    (idx: number) => {
      if (total <= 1) return
      const s = animRef.current
      const normalizedCur = ((Math.round(s.targetProgress) % total) + total) % total
      let delta = idx - normalizedCur
      if (delta > total / 2) delta -= total
      if (delta < -total / 2) delta += total
      s.targetProgress = Math.round(s.targetProgress) + delta
      scheduleTickRef.current?.()
    },
    [total]
  )

  const goNext = useCallback(() => {
    if (total <= 1) return
    animRef.current.targetProgress = Math.round(animRef.current.targetProgress) + 1
    scheduleTickRef.current?.()
  }, [total])

  const goPrev = useCallback(() => {
    if (total <= 1) return
    animRef.current.targetProgress = Math.round(animRef.current.targetProgress) - 1
    scheduleTickRef.current?.()
  }, [total])

  // Auto-cycle gently every 9s (0.5x slower transition pace), paused whenever mouse hovers or user drags
  useEffect(() => {
    if (viewMode !== 'deck' || isHovered || isGrabbing || prefersReducedMotion || total <= 1) return
    const timer = window.setInterval(goNext, 9000)
    return () => window.clearInterval(timer)
  }, [viewMode, isHovered, isGrabbing, prefersReducedMotion, total, goNext])

  // On-demand floating-point rAF physics & GPU card transforms (stops at 0fps when idle)
  useEffect(() => {
    if (viewMode !== 'deck' || total === 0) return

    let frameId = 0
    const applyCardTransforms = (progress: number) => {
      const vw = window.innerWidth
      const isLargeDesktop = vw >= 1024
      const isDesktop = vw >= 768
      const isTablet = vw >= 640
      const stepX = isDesktop ? -72 : isTablet ? -58 : -36
      const stepY = isTablet ? -14 : -10
      const rearDepth = Math.min(3.2, Math.max(1, total - 1))
      const targetRearOpacity = rearDepth > 3 ? 0 : 1 - rearDepth * 0.16

      for (let idx = 0; idx < total; idx++) {
        const el = cardRefs.current[idx]
        if (!el) continue

        const rawDiff = ((idx - progress) % total + total) % total

        let tx = 0
        let ty = 0
        let scale = 1
        let rotZ = 0
        let opacity = 1
        let brightness = 1
        let zIndex = 30
        let shadow = isLargeDesktop
          ? '0 24px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(197, 155, 95, 0.35)'
          : '0 14px 32px rgba(0, 0, 0, 0.55)'

        if (rawDiff >= total - 1 && total > 1) {
          // Top card continuously peeling outward/downward and sweeping behind the stack
          const exitT = total - rawDiff // 0 (front) -> 1 (rear of stack)
          const eased = easeInOutCubic(exitT)
          const arc = Math.sin(exitT * Math.PI)

          tx = lerp(0, stepX * rearDepth, eased) + arc * (isTablet ? 95 : 65)
          ty = lerp(0, stepY * rearDepth, eased) + arc * 32
          scale = lerp(1, 1 - rearDepth * 0.09, eased)
          rotZ = arc * 4.5
          opacity = lerp(1, targetRearOpacity, eased)
          brightness = lerp(1, 1 - Math.min(3, rearDepth) * 0.16, eased)
          zIndex = exitT < 0.42 ? 32 : 4

          if (exitT < 0.42) {
            shadow = isLargeDesktop
              ? '0 24px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(197, 155, 95, 0.32)'
              : '0 14px 32px rgba(0, 0, 0, 0.55)'
          } else {
            shadow = isLargeDesktop
              ? `${-8 * rearDepth}px ${14 + rearDepth * 6}px ${28 + rearDepth * 8}px rgba(0, 0, 0, 0.28)`
              : 'none'
          }
        } else if (rawDiff <= rearDepth) {
          // Card smoothly advancing along the diagonal receding depth stack
          const d = rawDiff
          tx = stepX * d
          ty = stepY * d
          scale = 1 - d * 0.09
          opacity = d > 3 ? Math.max(0, 1 - (d - 3) * 5) * (1 - 3 * 0.16) : 1 - d * 0.16
          brightness = 1 - Math.min(3, d) * 0.16
          zIndex = Math.round(30 - d * 5)

          if (d < 0.25) {
            const haloAlpha = (0.35 * (1 - d / 0.25)).toFixed(2)
            shadow = isLargeDesktop
              ? `0 24px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(197, 155, 95, ${haloAlpha})`
              : '0 14px 32px rgba(0, 0, 0, 0.55)'
          } else {
            const sAlpha = Math.max(0.18, 0.48 - d * 0.08).toFixed(2)
            shadow = isLargeDesktop
              ? `${(-8 * d).toFixed(1)}px ${(14 + d * 6).toFixed(1)}px ${(28 + d * 8).toFixed(1)}px rgba(0, 0, 0, ${sAlpha})`
              : 'none'
          }
        } else {
          // Tail cards hidden neatly behind the rear slot
          tx = stepX * rearDepth
          ty = stepY * rearDepth
          scale = 1 - rearDepth * 0.09
          opacity = 0
          brightness = 0.45
          zIndex = 3
          shadow = 'none'
        }

        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rotZ.toFixed(2)}deg)`
        el.style.opacity = opacity.toFixed(3)
        el.style.filter = isLargeDesktop ? `brightness(${brightness.toFixed(3)})` : ''
        el.style.zIndex = String(zIndex)
        el.style.boxShadow = shadow
        el.style.pointerEvents = opacity > 0.08 ? 'auto' : 'none'
      }
    }

    const tick = () => {
      frameId = 0
      const s = animRef.current
      const diff = s.targetProgress - s.currentProgress

      if (prefersReducedMotion || Math.abs(diff) < 0.0005) {
        s.currentProgress = s.targetProgress
        applyCardTransforms(s.currentProgress)

        const nearestIdx = ((Math.round(s.currentProgress) % total) + total) % total
        if (nearestIdx !== s.lastReportedIndex) {
          s.lastReportedIndex = nearestIdx
          setActiveIndex(nearestIdx)
        }
        return
      }

      const easingFactor = s.isDragging ? 0.16 : 0.032
      s.currentProgress += diff * easingFactor
      applyCardTransforms(s.currentProgress)

      const nearestIdx = ((Math.round(s.currentProgress) % total) + total) % total
      if (nearestIdx !== s.lastReportedIndex) {
        s.lastReportedIndex = nearestIdx
        setActiveIndex(nearestIdx)
      }

      frameId = window.requestAnimationFrame(tick)
    }

    const scheduleTick = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(tick)
      }
    }

    scheduleTickRef.current = scheduleTick
    applyCardTransforms(animRef.current.currentProgress)

    const onResize = () => {
      applyCardTransforms(animRef.current.currentProgress)
    }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      scheduleTickRef.current = null
      window.removeEventListener('resize', onResize)
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [viewMode, total, prefersReducedMotion])

  // Continuous scroll-wheel progress over the deck
  useEffect(() => {
    const el = deckRef.current
    if (!el || viewMode !== 'deck' || total <= 1) return

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX)
      const absY = Math.abs(e.deltaY)
      const primaryDelta = absX > absY ? e.deltaX : e.deltaY
      if (Math.abs(primaryDelta) < 2) return

      e.preventDefault()
      const s = animRef.current
      // Continuous floating-point scroll progress (0.5x slower silky glide)
      const clampedStep = Math.max(-65, Math.min(65, primaryDelta)) * 0.0014
      s.targetProgress += clampedStep
      scheduleTickRef.current?.()

      if (wheelSettleTimerRef.current !== null) {
        window.clearTimeout(wheelSettleTimerRef.current)
      }
      wheelSettleTimerRef.current = window.setTimeout(() => {
        s.targetProgress = Math.round(s.targetProgress)
        scheduleTickRef.current?.()
      }, 420)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      if (wheelSettleTimerRef.current !== null) {
        window.clearTimeout(wheelSettleTimerRef.current)
      }
    }
  }, [viewMode, total])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current
    s.isDragging = true
    s.hasDragged = false
    s.pointerId = e.pointerId
    s.startX = e.clientX
    s.startY = e.clientY
    s.dragBaseProgress = s.targetProgress
    setIsGrabbing(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current
    if (!s.isDragging || e.pointerId !== s.pointerId) return

    const dx = e.clientX - s.startX
    const dy = e.clientY - s.startY

    if (!s.hasDragged && Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
      s.hasDragged = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if pointer capture is unsupported
      }
    }

    if (s.hasDragged) {
      // Swiping left advances forward; swiping right goes back
      s.targetProgress = s.dragBaseProgress - dx / 180
      scheduleTickRef.current?.()
    }
  }

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current
    if (!s.isDragging || e.pointerId !== s.pointerId) return
    s.isDragging = false
    setIsGrabbing(false)

    const dx = e.clientX - s.startX
    if (s.hasDragged) {
      s.suppressClickUntil = performance.now() + 260
      if (Math.abs(dx) > 32 && Math.abs(s.targetProgress - s.dragBaseProgress) < 0.5) {
        s.targetProgress = Math.round(s.dragBaseProgress) + (dx < 0 ? 1 : -1)
      } else {
        s.targetProgress = Math.round(s.targetProgress)
      }
      scheduleTickRef.current?.()
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
      } catch {
        // Ignore release errors
      }
    }
  }

  if (total === 0) return null

  const glowDriftX = ((activeIndex % 3) - 1) * 20
  const glowScale = activeIndex % 2 === 0 ? 1.04 : 0.98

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
          /* Classic Grid View (Portrait Rectangular Cards) */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {items.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative aspect-[3/4] rounded-2xl border border-[#C59B5F]/45 overflow-hidden bg-[#1C1611] shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#C59B5F]"
              >
                {cat.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2A2118] to-[#14110E]">
                    <span className="text-4xl" aria-hidden="true">
                      {CATEGORY_ICONS[cat.slug] || '🪑'}
                    </span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110E]/90 via-[#14110E]/20 to-transparent" />
                <span className="absolute top-3 left-3 text-[10px] font-medium text-[#C59B5F] tabular-slashed bg-[#14110E]/75 px-2 py-0.5 rounded-full border border-[#C59B5F]/35">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="absolute inset-x-3 bottom-3">
                  <p className="font-serif text-sm sm:text-base font-semibold text-[#F7F4EF] leading-tight truncate">
                    {cat.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          /* Interactive Scroll-Linked & Hover-Activated Rectangular Card Stack */
          <div
            className="relative flex flex-col items-center"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div
              ref={deckRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              aria-label="Interactive category card stack. Hover a back card, scroll, drag, or click to explore."
              className="relative z-10 flex items-center justify-center pl-24 sm:pl-44 md:pl-56 py-8 sm:py-10 touch-pan-y select-none cursor-grab active:cursor-grabbing"
            >
              {/* Warm Golden Radial Backlight Glow behind the deck */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-16 sm:-inset-24 -z-10 rounded-full bg-[radial-gradient(circle,rgba(197,155,95,0.62)_0%,rgba(168,130,74,0.34)_38%,rgba(197,155,95,0.12)_62%,transparent_80%)] blur-xl lg:blur-[90px] lg:animate-pulse motion-reduce:animate-none transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translate3d(${glowDriftX}px, 0, 0) scale(${glowScale})`,
                }}
              />

              {/* Diagonal Depth Deck Stage (Rectangular Portrait Cards) */}
              <div
                className="relative w-[220px] sm:w-[270px] md:w-[300px] aspect-[3/4]"
                style={{ perspective: '1200px' }}
              >
                {items.map((cat, idx) => {
                  const isFront = idx === activeIndex
                  return (
                    <Link
                      key={cat.id}
                      ref={el => {
                        cardRefs.current[idx] = el
                      }}
                      href={`/categories/${cat.slug}`}
                      onMouseEnter={() => {
                        const s = animRef.current
                        if (isFront || s.isDragging) return
                        // Only bring hovered back card forward when stack isn't already mid-glide
                        if (Math.abs(s.targetProgress - s.currentProgress) < 0.22) {
                          goToIndex(idx)
                        }
                      }}
                      onClick={e => {
                        if (performance.now() < animRef.current.suppressClickUntil) {
                          e.preventDefault()
                          return
                        }
                        if (!isFront) {
                          e.preventDefault()
                          goToIndex(idx)
                        }
                      }}
                      aria-label={isFront ? `View ${cat.name} collection` : `Bring ${cat.name} to front`}
                      className="absolute inset-0 aspect-[3/4] rounded-2xl border border-[#C59B5F]/45 overflow-hidden bg-[#1C1611] will-change-transform block hover:border-[#C59B5F]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"
                    >
                      {cat.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          decoding="async"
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
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110E]/92 via-[#14110E]/25 to-transparent" />

                      {/* Top-left subtle index badge */}
                      <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 px-2.5 py-0.5 rounded-full bg-[#14110E]/85 lg:bg-[#14110E]/75 border border-[#C59B5F]/40 text-[11px] font-medium text-[#C59B5F] tabular-slashed lg:backdrop-blur-sm">
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      {/* Bottom-left Category Name + View Collection */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 z-10">
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#F7F4EF] leading-snug">
                          {cat.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B5F] mt-1 whitespace-nowrap transition-opacity duration-300 ${
                            isFront ? 'opacity-100' : 'opacity-0'
                          }`}
                        >
                          <span>View Collection</span>
                          <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                        </span>
                      </div>
                    </Link>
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
                    onClick={() => goToIndex(idx)}
                    aria-label={`Show ${cat.name}`}
                    className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
              Hover a back card, scroll, or swipe to flip — click the front card to open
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
