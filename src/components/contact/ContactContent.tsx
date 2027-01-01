'use client'
import { useState } from 'react'
import { Phone, MessageCircle, MapPin, Instagram, Send, CheckCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react'
import { SiteSettings } from '@/types'

interface FieldErrors {
  name?: string
  phone?: string
  message?: string
  form?: string
}

export function ContactContent({ settings }: { settings: SiteSettings }) {
  const [form, setForm] = useState({ name: '', phone: '', interest: 'General Inquiry', message: '' })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const cleanWhatsApp = settings.whatsapp.replace(/\D/g, '')
  const hasValidWhatsApp = cleanWhatsApp.length >= 10

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {}
    const trimmedName = form.name.trim()
    const digitsPhone = form.phone.replace(/\D/g, '')
    const trimmedMsg = form.message.trim()

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).'
    }
    if (digitsPhone.length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone or WhatsApp number.'
    }
    if (trimmedMsg.length < 10) {
      nextErrors.message = 'Please enter a short message (at least 10 characters) describing what you need.'
    }
    if (!hasValidWhatsApp) {
      nextErrors.form = `WhatsApp destination number is not configured. Please call us directly at ${settings.phone}.`
    }
    return nextErrors
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setLoading(true)

    const text = `*New Inquiry from Website*\n\n*Name:* ${form.name.trim()}\n*Phone:* ${form.phone.trim()}\n*Interest:* ${form.interest}\n*Message:* ${form.message.trim()}`
    const url = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(text)}`

    const popup = window.open(url, '_blank', 'noopener,noreferrer')
    if (!popup) {
      // Popup was blocked; still show confirmation screen with direct link so user isn't stuck
      setLastWhatsAppUrl(url)
    } else {
      setLastWhatsAppUrl(url)
    }

    setSubmitted(true)
    setLoading(false)
  }

  return (
    <div className="bg-[#F7F4EF] min-h-screen">
      <div className="bg-[#EFEAE2] border-b border-stone-300">
        <div className="section-container py-12">
          <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-2">Get In Touch</p>
          <h1 className="font-serif text-3xl md:text-4xl text-[#14110E] mb-2">Contact Us</h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-xl leading-relaxed">
            Have a question about our handcrafted Sagwan furniture, mattresses, or custom orders? Reach out to us today.
          </p>
        </div>
      </div>

      <div className="section-container section-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          {/* Contact Details */}
          <div>
            <h2 className="font-serif text-2xl text-[#14110E] mb-4">We&apos;d Love to Hear From You</h2>
            <p className="text-stone-700 text-sm sm:text-base mb-8 leading-relaxed">
              Whether you&apos;re looking for a specific piece of furniture, want to discuss custom designs and measurements,
              or wish to visit our workshop and showroom — we are here to assist you.
            </p>

            <div className="space-y-4">
              <a
                href={`tel:${settings.phone}`}
                className="flex items-start gap-4 p-4 bg-white border border-stone-300 rounded-sm shadow-sm shadow-[#14110E]/10 hover:border-[#A8824A] transition-all duration-300 ease-out group"
              >
                <div className="w-11 h-11 bg-[#EFEAE2] border border-stone-300 rounded-sm flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#8B6730]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Phone</p>
                  <p className="text-[#14110E] font-medium text-base sm:text-lg tabular-slashed">{settings.phone}</p>
                  <p className="text-xs text-stone-600 tabular-slashed">Available 9:00 AM - 8:00 PM</p>
                </div>
              </a>

              {hasValidWhatsApp && (
                <a
                  href={`https://wa.me/${cleanWhatsApp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 bg-white border border-stone-300 rounded-sm shadow-sm shadow-[#14110E]/10 hover:border-[#1E6B43] transition-all duration-300 ease-out group"
                >
                  <div className="w-11 h-11 bg-[#1E6B43]/10 border border-[#1E6B43]/25 rounded-sm flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-5 h-5 text-[#1E6B43]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">WhatsApp</p>
                    <p className="text-[#14110E] font-medium text-base sm:text-lg">Instant Chat &amp; Inquiries</p>
                    <p className="text-xs text-stone-600">Fastest response time</p>
                  </div>
                </a>
              )}

              <div className="flex items-start gap-4 p-4 bg-white border border-stone-300 rounded-sm shadow-sm shadow-[#14110E]/10">
                <div className="w-11 h-11 bg-[#EFEAE2] border border-stone-300 rounded-sm flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-[#8B6730]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Showroom &amp; Workshop</p>
                  <p className="text-[#14110E] font-medium text-sm sm:text-base leading-relaxed">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-white border border-stone-300 rounded-sm shadow-sm shadow-[#14110E]/10">
                <div className="w-11 h-11 bg-[#EFEAE2] border border-stone-300 rounded-sm flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-[#8B6730]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Business Hours</p>
                  <p className="text-[#14110E] font-medium text-sm sm:text-base tabular-slashed">
                    Monday – Sunday: 9:00 AM – 8:30 PM
                  </p>
                </div>
              </div>

              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 bg-white border border-stone-300 rounded-sm shadow-sm shadow-[#14110E]/10 hover:border-[#A8824A] transition-all duration-300 ease-out group"
                >
                  <div className="w-11 h-11 bg-[#EFEAE2] border border-stone-300 rounded-sm flex items-center justify-center flex-shrink-0">
                    <Instagram className="w-5 h-5 text-[#8B6730]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Instagram</p>
                    <p className="text-[#14110E] font-medium text-sm sm:text-base">Follow our latest projects &amp; arrivals</p>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="bg-white p-6 md:p-8 rounded-sm border border-stone-300 shadow-lg shadow-[#14110E]/10">
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-14 h-14 bg-[#1E6B43]/10 border border-[#1E6B43]/30 text-[#1E6B43] rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl text-[#14110E] mb-2">Inquiry Ready!</h3>
                <p className="text-stone-600 text-sm mb-6 max-w-sm leading-relaxed">
                  Your message details have been prepared for WhatsApp. If the WhatsApp window did not open automatically, click below.
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {lastWhatsAppUrl && (
                    <a
                      href={lastWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4 flex-shrink-0" />
                      <span>Open WhatsApp Chat</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setForm({ name: '', phone: '', interest: 'General Inquiry', message: '' })
                    }}
                    className="btn-secondary whitespace-nowrap"
                  >
                    <span>Send Another Inquiry</span>
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-serif text-2xl text-[#14110E] mb-2">Send Us an Inquiry</h3>
                <p className="text-stone-600 text-sm mb-6 leading-relaxed">
                  Fill in your details and message, and we&apos;ll connect with you directly on WhatsApp.
                </p>

                {errors.form && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm mb-5 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{errors.form}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label htmlFor="contact-name" className="admin-label">Your Full Name *</label>
                    <input
                      id="contact-name"
                      value={form.name}
                      onChange={e => {
                        setForm(f => ({ ...f, name: e.target.value }))
                        if (errors.name) setErrors(err => ({ ...err, name: undefined }))
                      }}
                      placeholder="e.g. Ramesh Sharma"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={`admin-input ${errors.name ? 'border-red-500 focus:ring-red-400' : ''}`}
                    />
                    {errors.name && (
                      <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="admin-label">Phone / WhatsApp Number *</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={e => {
                        setForm(f => ({ ...f, phone: e.target.value }))
                        if (errors.phone) setErrors(err => ({ ...err, phone: undefined }))
                      }}
                      placeholder="+91 98765 43210"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                      className={`admin-input tabular-slashed ${errors.phone ? 'border-red-500 focus:ring-red-400' : ''}`}
                    />
                    {errors.phone && (
                      <p id="contact-phone-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-interest" className="admin-label">Interested In</label>
                    <select
                      id="contact-interest"
                      value={form.interest}
                      onChange={e => setForm(f => ({ ...f, interest: e.target.value }))}
                      className="admin-input"
                    >
                      <option value="Cupboards">Cupboards &amp; Wardrobes</option>
                      <option value="Wooden Beds">Wooden / Sagwan Beds</option>
                      <option value="Doors">Solid Sagwan &amp; Designer Doors</option>
                      <option value="Dining Tables">Dining Tables &amp; Chairs</option>
                      <option value="Sofa Fabrics">Sofa Fabrics &amp; Re-upholstery</option>
                      <option value="Foam & Mattresses">Foam &amp; Mattresses</option>
                      <option value="Custom Furniture">Customized Bespoke Furniture</option>
                      <option value="General Inquiry">General Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="admin-label">Your Message or Requirements *</label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={e => {
                        setForm(f => ({ ...f, message: e.target.value }))
                        if (errors.message) setErrors(err => ({ ...err, message: undefined }))
                      }}
                      placeholder="Tell us what you are looking for (dimensions, wood type, style, budget)..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className={`admin-input resize-none ${errors.message ? 'border-red-500 focus:ring-red-400' : ''}`}
                    />
                    {errors.message && (
                      <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center py-3 mt-2 whitespace-nowrap disabled:opacity-60"
                  >
                    <Send className="w-4 h-4 flex-shrink-0" />
                    <span>{loading ? 'Opening WhatsApp...' : 'Submit Inquiry via WhatsApp'}</span>
                  </button>
                  <p className="text-xs text-stone-600 text-center">
                    Opens WhatsApp with your inquiry pre-formatted for an instant response.
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Embedded Google Map if available */}
        {settings.google_maps_embed_url && (
          <div className="mt-16">
            <div className="text-center mb-6">
              <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase mb-1">Find Us</p>
              <h2 className="font-serif text-2xl md:text-3xl text-[#14110E]">Visit Our Showroom</h2>
            </div>
            <div className="w-full h-80 md:h-96 rounded-sm overflow-hidden border border-stone-300 shadow-lg shadow-[#14110E]/10">
              <iframe
                src={settings.google_maps_embed_url}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Shree Vishwakarma Showroom Location"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
