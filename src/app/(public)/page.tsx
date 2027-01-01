import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Hammer, Gem, Layers, Heart, Award } from 'lucide-react'
import { getSiteSettings, getCategoriesWithCoverFallback, getProducts, getProjects } from '@/lib/data'
import { ProductCatalogueGrid } from '@/components/ui/ProductCatalogueGrid'
import { CategoryCard } from '@/components/ui/CategoryCard'
import { CategoryCardStack } from '@/components/ui/CategoryCardStack'
import { HeroVideo } from '@/components/ui/HeroVideo'

export default async function HomePage() {
  const [settings, categories, featuredProducts, projects] = await Promise.all([
    getSiteSettings(),
    getCategoriesWithCoverFallback(),
    getProducts({ featured: true, limit: 8 }),
    getProjects(),
  ])

  const WHY_US = [
    { icon: Hammer, title: 'Quality Craftsmanship', desc: 'Every piece handcrafted by skilled artisans with decades of joinery experience.' },
    { icon: Gem, title: 'Premium Materials', desc: 'Seasoned Sagwan (Teak Wood), high-density foam, and lasting upholstery fabrics.' },
    { icon: Layers, title: 'Custom Designs', desc: 'Bespoke furniture tailored to your exact room dimensions, wood polish, and style.' },
    { icon: Heart, title: 'Superior Comfort', desc: 'Ergonomically built sofas and supportive mattresses designed for everyday living.' },
    { icon: Award, title: 'Trusted Quality', desc: 'Hundreds of happy homes furnished across the region with honest workshop pricing.' },
  ]

  const CRAFTSMANSHIP_QUOTES = [
    {
      quote: 'Good furniture is not bought for a season; it becomes part of your family’s daily life and memories for decades.',
      author: 'Workshop Philosophy',
      detail: 'Shree Vishwakarma Artisans',
    },
    {
      quote: 'The Sagwan double bed and sofa set we ordered fit our living room and bedroom measurements down to the last inch. Solid finish and zero creaking.',
      author: 'Custom Bedroom & Living Order',
      detail: 'Sagwan Teak & Linen Upholstery',
    },
    {
      quote: 'Visiting the workshop let us choose the exact foam firmness and fabric texture before crafting. Truly comfortable and built cleanly.',
      author: 'Bespoke Sofa & Mattress Client',
      detail: 'High-Density Foam & Custom Sizing',
    },
  ]

  return (
    <>
      {/* Hero (Background Video + Compact 0.75x Text Only) */}
      <section className="relative min-h-[85svh] flex items-end sm:items-center bg-[#14110E] overflow-hidden">
        {/* Full-bleed background video with mobile-reliable poster & attributes */}
        <HeroVideo src="/hero-video.mp4" poster="/hero-poster.jpg" />

        {/* Soft directional gradient overlays */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#14110E]/90 via-[#14110E]/40 to-[#14110E]/15" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#14110E]/75 via-[#14110E]/30 to-transparent" />

        {/* Soft bottom fade directly into the dark Interactive Card Stack section */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 sm:h-24 bg-gradient-to-t from-[#14110E] via-[#14110E]/40 to-transparent" />

        <div className="section-container relative z-20 w-full pt-12 pb-16 sm:py-20">
          <div className="max-w-md">
            <p className="text-[#C59B5F] text-[10px] sm:text-[11px] font-medium tracking-widest uppercase mb-1.5">
              Premium Furniture Manufacturers
            </p>
            <h1 className="font-serif text-xl sm:text-2xl md:text-3xl lg:text-4xl text-[#F7F4EF] leading-tight mb-2 max-w-md">
              {settings.hero_title}
            </h1>
            <p className="text-stone-200 text-xs sm:text-sm mb-4 sm:mb-5 leading-relaxed max-w-sm">
              {settings.hero_description}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/products"
                className="btn-primary text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5 whitespace-nowrap"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap border border-[#F7F4EF]/85 text-[#F7F4EF] font-semibold px-4 py-2 sm:px-5 sm:py-2.5 rounded-sm hover:bg-[#F7F4EF] hover:text-[#14110E] shadow-md shadow-[#14110E]/20 transition-all duration-300 ease-out text-xs sm:text-sm"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Dark Section Below Hero: Interactive Perspective Card Stack */}
      <CategoryCardStack categories={categories} />

      {/* Categories */}
      <section className="section-padding bg-[#F7F4EF]">
        <div className="section-container">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
            <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
              Browse by Category
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#14110E]">
              Our Collections
            </h2>
            <p className="text-stone-600 text-sm sm:text-base mt-2.5 leading-relaxed">
              Explore solid Sagwan wood furniture, custom sofas, and comfort-tested mattresses crafted in our workshop.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 items-stretch">
            {categories.slice(0, 8).map(cat => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="section-padding bg-gradient-to-b from-[#F7F4EF] via-[#EFEAE2] to-[#EFEAE2] border-t border-stone-200/80">
          <div className="section-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
              <div>
                <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
                  Handpicked for You
                </p>
                <h2 className="font-serif text-3xl md:text-4xl text-[#14110E]">
                  Featured Products
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-[#8B6730] hover:text-[#14110E] transition-all duration-300 ease-out self-start sm:self-auto"
              >
                <span>View All Products</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link>
            </div>
            <ProductCatalogueGrid products={featuredProducts} whatsapp={settings.whatsapp} />
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="relative bg-[#14110E] section-padding border-t border-[#C59B5F]/20">
        <div className="section-container">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
            <p className="text-[#C59B5F] text-xs font-semibold tracking-widest uppercase mb-2">
              Our Promise
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#F7F4EF]">
              Why Choose Us
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-5 items-stretch">
            {WHY_US.map(item => (
              <div
                key={item.title}
                className="flex flex-col items-center text-center p-4 sm:p-6 rounded-sm bg-[#1B1713] border border-[#C59B5F]/20 shadow-lg shadow-[#14110E]/30 transition-all duration-300 ease-out hover:border-[#C59B5F]/45 last:col-span-2 lg:last:col-span-1"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#C59B5F]/15 border border-[#C59B5F]/25 rounded-sm flex items-center justify-center mb-3 sm:mb-4">
                  <item.icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#C59B5F]" />
                </div>
                <h3 className="font-serif text-[#F7F4EF] text-base sm:text-lg font-semibold mb-1.5 sm:mb-2">
                  {item.title}
                </h3>
                <p className="text-stone-300 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Work Preview */}
      {projects.length > 0 && (
        <section className="section-padding bg-[#F7F4EF] border-t border-stone-200">
          <div className="section-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
              <div>
                <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
                  Real Projects
                </p>
                <h2 className="font-serif text-3xl md:text-4xl text-[#14110E]">
                  Our Work
                </h2>
              </div>
              <Link
                href="/our-work"
                className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-[#8B6730] hover:text-[#14110E] transition-all duration-300 ease-out self-start sm:self-auto"
              >
                <span>View Portfolio</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {projects.slice(0, 6).map(project => (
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
                    <h3 className="font-serif text-[#14110E] text-lg font-semibold group-hover:text-[#8B6730] transition-colors duration-300 ease-out">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="text-stone-600 text-sm mt-1.5 leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Craftsmanship Quotes & Client Words */}
      <section className="section-padding bg-gradient-to-b from-[#F7F4EF] via-[#EFEAE2] to-[#EFEAE2] border-t border-stone-200/80">
        <div className="section-container">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
            <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">
              Crafted With Pride
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#14110E]">
              Words &amp; Craftsmanship
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CRAFTSMANSHIP_QUOTES.map((item) => (
              <figure
                key={item.author}
                className="flex flex-col justify-between bg-white border border-stone-300 rounded-sm p-6 sm:p-7 shadow-md shadow-[#14110E]/10"
              >
                <blockquote className="hanging-quote relative pl-5 text-stone-700 text-sm sm:text-base leading-relaxed font-serif italic">
                  <span
                    aria-hidden="true"
                    className="absolute -left-1 -top-1 font-serif text-3xl leading-none text-[#A8824A] select-none"
                  >
                    &ldquo;
                  </span>
                  {item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 pt-4 border-t border-stone-200">
                  <p className="text-sm font-semibold text-[#14110E]">{item.author}</p>
                  <p className="text-xs font-medium text-[#8B6730] mt-0.5">{item.detail}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-b from-[#C59B5F] to-[#B68C4F] border-t border-[#A8824A] py-16">
        <div className="section-container text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-3">
            Looking for Custom Furniture?
          </h2>
          <p className="text-[#241E18] text-sm sm:text-base mb-8 max-w-xl mx-auto leading-relaxed">
            We specialize in bespoke furniture crafted to your exact dimensions, wood polish, and fabric preferences.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/contact"
              className="btn-secondary whitespace-nowrap"
            >
              <span>Get a Quote</span>
            </Link>
            <Link
              href="/categories/customized-furniture"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-[#14110E] text-[#F7F4EF] font-semibold text-sm px-6 py-2.5 rounded-sm border border-[#14110E] hover:bg-[#241E18] shadow-md shadow-[#14110E]/20 transition-all duration-300 ease-out"
            >
              <span>View Custom Work</span>
              <ArrowRight className="w-4 h-4 flex-shrink-0" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
