import type { Metadata } from 'next'
import './globals.css'

const SITE_URL = 'https://vishwakarma-furniture-ichhawar.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Shree Vishwakarma Foam Mattress and Furniture | Sagwan Wood Furniture in Ichhawar',
    template: '%s | Shree Vishwakarma Furniture Ichhawar',
  },
  description:
    'Handcrafted Sagwan teak wood furniture, custom sofas, wooden beds, doors, cupboards, and comfort foam mattresses in Ichhawar, Madhya Pradesh. Visit Shree Vishwakarma Foam Mattress and Furniture.',
  keywords: [
    'Shree Vishwakarma Foam Mattress and Furniture',
    'Ichhawar',
    'Madhya Pradesh',
    'Sagwan teak wood furniture',
    'custom sofas',
    'foam mattresses',
    'wooden beds',
    'doors',
    'cupboards',
    'furniture workshop Ichhawar',
  ],
  verification: {
    google: 'KaFBC09YCKXO-nGFuNTeJL0jWK3MJOm69xJhCTpzgd4',
  },
}

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': ['FurnitureStore', 'LocalBusiness'],
  name: 'Shree Vishwakarma Foam Mattress and Furniture',
  url: SITE_URL,
  description:
    'Showroom and workshop specializing in Sagwan teak wood furniture, custom sofas, foam mattresses, wooden beds, doors, and cupboards in Ichhawar, Madhya Pradesh, India.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Ichhawar',
    addressRegion: 'Madhya Pradesh',
    addressCountry: 'IN',
  },
  areaServed: ['Ichhawar', 'Sehore', 'Madhya Pradesh'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="overflow-x-clip">
      <body className="font-sans bg-[#F7F4EF] text-[#14110E] antialiased overflow-x-clip min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        {children}
      </body>
    </html>
  )
}
