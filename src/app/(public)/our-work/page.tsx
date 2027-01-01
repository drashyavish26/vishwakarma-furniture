'use client'
import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Project } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function OurWorkPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data, error: queryError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (queryError) {
        setError('Unable to load portfolio projects right now. Please check your connection and try again.')
        setProjects([])
      } else {
        setProjects(data || [])
      }
    } catch {
      setError('Unable to connect to our catalog server. Please refresh or try again in a moment.')
      setProjects([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const categories = ['all', ...Array.from(new Set(projects.map(p => p.category).filter(Boolean))) as string[]]
  const filtered = filter === 'all' ? projects : projects.filter(p => p.category === filter)

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">Portfolio</p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-2">Our Work</h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl">
            Real projects, real craftsmanship — see what we&apos;ve built for our customers.
          </p>
        </div>
      </div>

      <div className="section-container py-8 md:py-10">
        {!error && categories.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-8">
            {categories.map(cat => (
              <button
                type="button"
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-sm border whitespace-nowrap transition-all duration-300 ease-out capitalize ${
                  filter === cat
                    ? 'bg-[#14110E] text-[#F7F4EF] border-[#14110E]'
                    : 'bg-white border-stone-300 text-[#14110E] hover:border-[#8B6730]'
                }`}
              >
                {cat === 'all' ? 'All Work' : cat}
              </button>
            ))}
          </div>
        )}

        {error ? (
          <div
            role="alert"
            className="bg-white border border-red-300 rounded-sm p-8 max-w-lg mx-auto text-center shadow-md shadow-[#14110E]/10 my-8"
          >
            <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4 text-red-700">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-xl text-[#14110E] mb-2">Could Not Load Portfolio</h2>
            <p className="text-stone-600 text-sm mb-6 leading-relaxed">{error}</p>
            <button type="button" onClick={fetchProjects} className="btn-primary whitespace-nowrap">
              <RotateCcw className="w-4 h-4 flex-shrink-0" />
              <span>Retry</span>
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-sm border border-stone-300 overflow-hidden">
                <div className="skeleton aspect-[4/3] w-full" />
                <div className="p-5 space-y-2">
                  <div className="skeleton h-6 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-stone-300 rounded-sm shadow-md shadow-[#14110E]/10 text-center py-16 px-6 max-w-lg mx-auto my-8">
            <p className="font-serif text-2xl text-[#14110E] mb-2">No projects published yet</p>
            <p className="text-stone-600 text-sm leading-relaxed">
              Check back soon — we regularly add photos of our custom beds, sofas, and woodwork installations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filtered.map(project => (
              <article
                key={project.id}
                className="group flex flex-col h-full overflow-hidden rounded-sm bg-white border border-stone-300 shadow-md shadow-[#14110E]/10 card-hover"
              >
                <div className="relative aspect-[4/3] w-full bg-[#EFEAE2] flex-shrink-0">
                  {project.image_url ? (
                    <Image
                      src={project.image_url}
                      alt={project.title}
                      fill
                      loading="lazy"
                      decoding="async"
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-stone-600 font-serif italic text-sm">Photo coming soon</span>
                    </div>
                  )}
                  {project.category && (
                    <span className="absolute top-3 left-3 bg-[#C59B5F] text-[#14110E] border border-[#A8824A] text-xs font-semibold px-2.5 py-1 rounded-sm">
                      {project.category}
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="font-serif text-[#14110E] text-xl font-semibold group-hover:text-[#8B6730] transition-colors duration-300 ease-out mb-1.5">
                    {project.title}
                  </h2>
                  {project.description && (
                    <p className="text-stone-600 text-sm leading-relaxed">{project.description}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
