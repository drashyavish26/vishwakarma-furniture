import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductBySlug, getSiteSettings } from '@/lib/data'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { ProductGallery } from '@/components/ui/ProductGallery'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Phone, Package, Ruler, Palette, Wrench } from 'lucide-react'

interface PageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps) {
  const product = await getProductBySlug(params.slug)
  if (!product) return { title: 'Product Not Found' }
  const categoryName =
    product.category && typeof product.category === 'object' ? product.category.name : undefined
  return { title: product.name?.trim() || categoryName || 'Furniture Collection' }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()])
  if (!product) notFound()

  const categoryName =
    product.category && typeof product.category === 'object' ? product.category.name : ''
  const displayTitle = product.name?.trim() || categoryName || 'Handcrafted Furniture Piece'

  const images = [...(product.product_images || [])].sort((a, b) => {
    if (a.is_primary) return -1
    if (b.is_primary) return 1
    return a.display_order - b.display_order
  })

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="section-container py-8 md:py-12">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-[#8B6730] hover:text-[#14110E] transition-colors duration-300 ease-out mb-6 text-sm font-medium whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 flex-shrink-0" />
          <span>Back to Products</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          <ProductGallery images={images} productName={displayTitle} />

          <div>
            {product.category && typeof product.category === 'object' && (
              <Link
                href={`/categories/${product.category.slug}`}
                className="inline-block text-[#8B6730] text-xs font-semibold uppercase tracking-widest hover:text-[#14110E] transition-colors duration-300 ease-out"
              >
                {product.category.name}
              </Link>
            )}
            <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mt-2 mb-4 leading-tight">
              {displayTitle}
            </h1>

            {product.price ? (
              <p className="font-serif text-2xl md:text-3xl text-[#8B6730] font-semibold mb-6 tabular-slashed">
                {formatPrice(product.price)}
              </p>
            ) : (
              <p className="text-[#8B6730] text-base sm:text-lg font-medium mb-6">
                Price on Request — Contact us for dimensions &amp; quote
              </p>
            )}

            {product.description && (
              <p className="text-stone-700 text-sm sm:text-base leading-relaxed mb-8">
                {product.description}
              </p>
            )}

            <div className="space-y-3.5 mb-8">
              {product.material && (
                <div className="flex items-start gap-3 p-4 bg-[#EFEAE2] border border-stone-300 rounded-sm">
                  <Package className="w-5 h-5 text-[#8B6730] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Material</p>
                    <p className="text-[#14110E] font-medium text-sm sm:text-base mt-0.5">{product.material}</p>
                  </div>
                </div>
              )}
              {product.sizes?.length > 0 && (
                <div className="flex items-start gap-3 p-4 bg-[#EFEAE2] border border-stone-300 rounded-sm">
                  <Ruler className="w-5 h-5 text-[#8B6730] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Available Sizes</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {product.sizes.map(s => (
                        <span
                          key={s}
                          className="text-xs font-medium bg-white text-[#14110E] border border-stone-300 px-2.5 py-1 rounded-sm tabular-slashed"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {product.colors?.length > 0 && (
                <div className="flex items-start gap-3 p-4 bg-[#EFEAE2] border border-stone-300 rounded-sm">
                  <Palette className="w-5 h-5 text-[#8B6730] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Available Colors &amp; Finishes</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {product.colors.map(c => (
                        <span
                          key={c}
                          className="text-xs font-medium bg-white text-[#14110E] border border-stone-300 px-2.5 py-1 rounded-sm"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {product.customization_available && (
                <div className="flex items-center gap-3 p-4 bg-[#C59B5F]/15 border border-[#C59B5F]/50 rounded-sm">
                  <Wrench className="w-5 h-5 text-[#8B6730] flex-shrink-0" />
                  <p className="text-[#14110E] text-sm font-medium">
                    Custom sizing, polish &amp; fabric options available on request
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <WhatsAppButton
                whatsapp={settings.whatsapp}
                productName={displayTitle}
                categoryName={categoryName || undefined}
                className="flex-1 justify-center py-3 whitespace-nowrap"
              />
              <a
                href={`tel:${settings.phone}`}
                className="btn-secondary flex-1 justify-center py-3 tabular-slashed whitespace-nowrap"
              >
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>Call {settings.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
