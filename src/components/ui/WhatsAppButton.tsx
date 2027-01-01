'use client'
import { useEffect, useState } from 'react'
import { MessageCircle, AlertCircle } from 'lucide-react'
import { buildWhatsAppInquiryUrl, cn } from '@/lib/utils'

interface WhatsAppButtonProps {
  whatsapp: string
  productName?: string
  categoryName?: string
  className?: string
  variant?: 'default' | 'floating'
}

export function WhatsAppButton({
  whatsapp,
  productName,
  categoryName,
  className,
  variant = 'default',
}: WhatsAppButtonProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [currentPageUrl, setCurrentPageUrl] = useState('')

  useEffect(() => {
    setCurrentPageUrl(window.location.href)
  }, [])

  const number = whatsapp.replace(/\D/g, '')
  const isValidNumber = number.length >= 10
  const url = buildWhatsAppInquiryUrl({
    whatsapp,
    productName,
    categoryName,
    pageUrl: productName || categoryName ? currentPageUrl : undefined,
  })

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isValidNumber) {
      e.preventDefault()
      setErrorMsg('WhatsApp number is not configured properly. Please call us or visit the Contact page.')
      return
    }
    setErrorMsg(null)
    if (productName || categoryName) {
      e.currentTarget.href = buildWhatsAppInquiryUrl({
        whatsapp,
        productName,
        categoryName,
        pageUrl: window.location.href,
      })
    }
  }

  if (variant === 'floating') {
    if (!isValidNumber) return null
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'fixed bottom-5 right-5 z-40 inline-flex items-center justify-center bg-[#1E6B43] text-[#F7F4EF] p-3.5 rounded-full border border-[#C59B5F]/40 shadow-xl shadow-[#14110E]/25 hover:bg-[#175535] transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B5F]',
          className
        )}
        aria-label="Contact us on WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    )
  }

  return (
    <div className={cn('inline-flex flex-col', className?.includes('flex-1') && 'flex-1')}>
      <a
        href={isValidNumber ? url : '#whatsapp-unavailable'}
        target={isValidNumber ? '_blank' : undefined}
        rel={isValidNumber ? 'noopener noreferrer' : undefined}
        onClick={handleClick}
        className={cn('btn-whatsapp whitespace-nowrap', className)}
      >
        <MessageCircle className="w-4 h-4 flex-shrink-0" />
        <span>WhatsApp Inquiry</span>
      </a>
      {errorMsg && (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-sm">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  )
}
