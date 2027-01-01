import Link from 'next/link'
import { Phone, MapPin, Instagram, MessageCircle } from 'lucide-react'
import { SiteSettings } from '@/types'

export function Footer({ settings }: { settings: SiteSettings }) {
  const number = settings.whatsapp.replace(/\D/g, '')
  const hasWhatsApp = number.length >= 10
  const whatsappUrl = hasWhatsApp
    ? `https://wa.me/${number}?text=${encodeURIComponent('Hello, I would like to know more about your furniture collection.')}`
    : '/contact'

  return (
    <footer className="bg-[#14110E] text-stone-300 border-t border-[#C59B5F]/20">
      <div className="section-container py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div className="sm:col-span-2">
            <h3 className="font-serif text-2xl text-[#F7F4EF] mb-2">Shree Vishwakarma</h3>
            <p className="text-xs font-medium text-[#C59B5F] tracking-widest uppercase mb-4">
              Foam Mattress &amp; Furniture
            </p>
            <p className="text-sm text-stone-300 leading-relaxed max-w-md">
              Crafting premium quality Sagwan (Teak Wood) furniture and supportive mattresses for discerning homes.
              Quality, comfort, and elegance — built to last generations.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-[#F7F4EF] text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/products', label: 'All Products' },
                { href: '/categories', label: 'Categories' },
                { href: '/our-work', label: 'Our Work' },
                { href: '/about', label: 'About Us' },
                { href: '/contact', label: 'Contact' },
              ].map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-300 hover:text-[#C59B5F] whitespace-nowrap transition-all duration-300 ease-out"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-[#F7F4EF] text-lg mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B5F] mt-0.5 flex-shrink-0" />
                <span className="text-sm text-stone-300 leading-relaxed">{settings.address}</span>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-2.5 text-sm text-stone-300 hover:text-[#C59B5F] tabular-slashed transition-all duration-300 ease-out"
                >
                  <Phone className="w-4 h-4 text-[#C59B5F] flex-shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                {hasWhatsApp ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-stone-300 hover:text-[#C59B5F] whitespace-nowrap transition-all duration-300 ease-out"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C59B5F] flex-shrink-0" />
                    <span>WhatsApp Inquiry</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2.5 text-sm text-stone-300 hover:text-[#C59B5F] whitespace-nowrap transition-all duration-300 ease-out"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C59B5F] flex-shrink-0" />
                    <span>Send Inquiry</span>
                  </Link>
                )}
              </li>
              {settings.instagram && (
                <li>
                  <a
                    href={settings.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-sm text-stone-300 hover:text-[#C59B5F] whitespace-nowrap transition-all duration-300 ease-out"
                  >
                    <Instagram className="w-4 h-4 text-[#C59B5F] flex-shrink-0" />
                    <span>Instagram</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-stone-400 tabular-slashed text-center sm:text-left">
            © {new Date().getFullYear()} Shree Vishwakarma Foam Mattress and Furniture. All rights reserved.
          </p>
          <Link
            href="/admin/login"
            className="text-xs text-stone-400 hover:text-[#C59B5F] whitespace-nowrap transition-all duration-300 ease-out"
          >
            Owner Login
          </Link>
        </div>
      </div>
    </footer>
  )
}
