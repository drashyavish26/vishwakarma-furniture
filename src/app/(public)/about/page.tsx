import { Metadata } from 'next'
import { getSiteSettings } from '@/lib/data'
import { Phone, MessageCircle, Instagram, Hammer, Award, Users } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = { title: 'About Us' }

export default async function AboutPage() {
  const settings = await getSiteSettings()
  const number = settings.whatsapp.replace(/\D/g, '')
  const hasWhatsApp = number.length >= 10
  const whatsappUrl = `https://wa.me/${number}?text=${encodeURIComponent('Hello, I would like to learn more about Shree Vishwakarma Furniture.')}`

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-[#14110E] via-[#1C1713] to-[#14110E] text-[#F7F4EF] border-b border-[#C59B5F]/20">
        <div className="section-container py-16 md:py-24">
          <p className="text-[#C59B5F] text-xs font-semibold tracking-widest uppercase mb-3">
            Our Story
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl mb-4 max-w-2xl leading-tight">
            Craftsmanship Passed Down Through Generations
          </h1>
          <p className="text-stone-300 text-sm sm:text-base max-w-xl leading-relaxed">
            {settings.about_description}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-gradient-to-b from-[#C59B5F] to-[#B68C4F] border-b border-[#A8824A]">
        <div className="section-container py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {[
              { icon: Hammer, num: '500+', label: 'Projects Completed' },
              { icon: Users, num: '300+', label: 'Happy Families' },
              { icon: Award, num: '10+', label: 'Years Experience' },
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center">
                <item.icon className="w-7 h-7 text-[#14110E] mb-2" />
                <p className="font-serif text-3xl text-[#14110E] font-bold tabular-slashed">{item.num}</p>
                <p className="text-[#241E18] text-sm font-medium mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Story */}
      <div className="section-container section-padding">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-3xl text-[#14110E] mb-6">Why We Do What We Do</h2>
          <div className="space-y-4 text-stone-700 leading-relaxed text-base">
            <p>
              At Shree Vishwakarma Foam Mattress and Furniture, we believe that your home deserves lasting materials and honest craftsmanship.
              Every piece of furniture we build is a reflection of our commitment to structural strength, comfort, and customer satisfaction.
            </p>
            <p>
              Specializing in Sagwan (Teak Wood) furniture — valued for its natural grain, resistance to wear,
              and timeless presence — we source seasoned timber to craft beds, sofa frames, dining tables,
              and custom pieces built for everyday Indian homes.
            </p>
            <p>
              From our workshop floor, each order passes through the hands of skilled woodworkers and upholsterers.
              We pair traditional mortise-and-tenon joinery with clean modern finishes and high-density foam mattresses.
            </p>
          </div>

          {/* Craftsmanship Quote */}
          <figure className="my-10 bg-white border border-stone-300 rounded-sm p-6 sm:p-8 shadow-md shadow-[#14110E]/10">
            <blockquote className="hanging-quote relative pl-5 font-serif italic text-lg sm:text-xl text-[#14110E] leading-relaxed">
              <span
                aria-hidden="true"
                className="absolute -left-1 -top-1 font-serif text-3xl leading-none text-[#A8824A] select-none"
              >
                &ldquo;
              </span>
              True comfort begins beneath the surface — seasoned Sagwan joinery you can trust and supportive cushioning tailored to your home.&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-xs font-semibold tracking-wider uppercase text-[#8B6730]">
              — Shree Vishwakarma Workshop Standard
            </figcaption>
          </figure>

          <div className="mt-8 flex flex-wrap gap-3">
            {hasWhatsApp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                <span>Chat on WhatsApp</span>
              </a>
            )}
            <a
              href={`tel:${settings.phone}`}
              className="btn-secondary tabular-slashed whitespace-nowrap"
            >
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>{settings.phone}</span>
            </a>
            {settings.instagram && (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 flex-shrink-0" />
                <span>Instagram</span>
              </a>
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-stone-300">
            <h3 className="font-serif text-xl text-[#14110E] mb-4">Explore Our Work</h3>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary text-sm px-5 py-2.5 whitespace-nowrap">
                <span>View Products</span>
              </Link>
              <Link href="/our-work" className="btn-secondary text-sm px-5 py-2.5 whitespace-nowrap">
                <span>Our Portfolio</span>
              </Link>
              <Link href="/contact" className="btn-secondary text-sm px-5 py-2.5 whitespace-nowrap">
                <span>Get a Quote</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
