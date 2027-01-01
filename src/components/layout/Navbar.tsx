'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/categories', label: 'Categories' },
  { href: '/our-work', label: 'Our Work' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
]

interface NavbarProps {
  businessName: string
  whatsapp: string
}

export function Navbar({ businessName, whatsapp }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const number = whatsapp.replace(/\D/g, '')
  const hasValidWhatsApp = number.length >= 10
  const whatsappUrl = hasValidWhatsApp
    ? `https://wa.me/${number}?text=${encodeURIComponent(`Hello, I would like to know more about ${businessName}'s furniture collection.`)}`
    : '/contact'

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ease-out',
        scrolled
          ? 'bg-[#F7F4EF]/[0.98] md:bg-[#F7F4EF]/95 md:backdrop-blur-md border-stone-300 shadow-md shadow-[#14110E]/10'
          : 'bg-[#F7F4EF]/[0.98] md:bg-[#F7F4EF]/95 md:backdrop-blur-sm border-stone-200'
      )}
    >
      <nav aria-label="Primary Navigation" className="section-container">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          <Link
            href="/"
            className="flex flex-col leading-tight min-w-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]"
          >
            <span className="font-serif text-base sm:text-lg md:text-xl font-bold text-[#14110E] whitespace-nowrap">
              Shree Vishwakarma
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-[#8B6730] tracking-wider uppercase whitespace-nowrap">
              Furniture &amp; Mattress
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map(link => {
              const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'text-sm font-medium whitespace-nowrap py-1 border-b-2 transition-all duration-300 ease-out',
                    active
                      ? 'text-[#8B6730] border-[#C59B5F]'
                      : 'text-[#14110E] border-transparent hover:text-[#8B6730]'
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            {hasValidWhatsApp ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp text-xs sm:text-sm px-4 py-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                <span className="hidden lg:inline">WhatsApp Inquiry</span>
                <span className="lg:hidden">Inquiry</span>
              </a>
            ) : (
              <Link href="/contact" className="btn-primary text-xs sm:text-sm px-4 py-2 whitespace-nowrap">
                Contact Us
              </Link>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden p-2 rounded-sm border border-stone-300 text-[#14110E] hover:bg-stone-200/70 transition-all duration-300 ease-out flex-shrink-0"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="lg:hidden bg-[#F7F4EF] border-t border-stone-200 shadow-lg shadow-[#14110E]/15 transition-all duration-300 ease-out">
          <div className="section-container py-4 space-y-1">
            {NAV_LINKS.map(link => {
              const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'block px-3.5 py-2.5 rounded-sm text-sm font-medium whitespace-nowrap transition-all duration-300 ease-out',
                    active
                      ? 'bg-[#EFEAE2] text-[#8B6730] border border-stone-300'
                      : 'text-[#14110E] hover:bg-[#EFEAE2]'
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
            <div className="pt-2">
              {hasValidWhatsApp ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="btn-whatsapp w-full justify-center whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 flex-shrink-0" /> WhatsApp Inquiry
                </a>
              ) : (
                <Link
                  href="/contact"
                  onClick={() => setIsOpen(false)}
                  className="btn-primary w-full justify-center whitespace-nowrap"
                >
                  Contact Us
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
