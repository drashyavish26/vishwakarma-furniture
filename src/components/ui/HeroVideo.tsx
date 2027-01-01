'use client'
import { useEffect, useRef } from 'react'

interface HeroVideoProps {
  src: string
  poster: string
}

export function HeroVideo({ src, poster }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Enforce muted properties programmatically for strict iOS/Android autoplay policies
    video.defaultMuted = true
    video.muted = true
    video.playsInline = true

    const attemptPlay = () => {
      if (video.paused) {
        video.play().catch(() => {
          // Low Power Mode / Data Saver may pause autoplay; poster remains cleanly visible
        })
      }
    }

    attemptPlay()
    video.addEventListener('loadeddata', attemptPlay)
    return () => {
      video.removeEventListener('loadeddata', attemptPlay)
    }
  }, [])

  return (
    <video
      ref={videoRef}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
      className="absolute inset-0 z-0 h-full w-full object-cover object-center"
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}
