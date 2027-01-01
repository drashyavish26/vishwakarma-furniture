'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RotateCcw, Home } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center bg-white p-8 rounded-sm border border-stone-300 shadow-lg shadow-[#14110E]/10">
        <div className="w-14 h-14 bg-red-50 border border-red-200 text-red-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-2xl md:text-3xl text-[#14110E] mb-2">Something Went Wrong</h1>
        <p className="text-stone-600 text-sm mb-6 leading-relaxed">
          We ran into an unexpected problem loading this page. Please try refreshing below or return to our home page.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary justify-center text-sm px-5 py-2.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 flex-shrink-0" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="btn-secondary justify-center text-sm px-5 py-2.5 whitespace-nowrap"
          >
            <Home className="w-4 h-4 flex-shrink-0" />
            <span>Home Page</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
