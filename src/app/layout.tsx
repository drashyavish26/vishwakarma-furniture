import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Shree Vishwakarma Foam Mattress and Furniture',
    template: '%s | Shree Vishwakarma Furniture',
  },
  description: 'Discover beautifully crafted Sagwan (Teak Wood) furniture, sofas, beds, mattresses, and custom furniture.',
  keywords: ['furniture', 'sagwan', 'teak wood', 'sofa', 'beds', 'mattresses', 'custom furniture'],
  verification: {
    google: 'KaFBC09YCKXO-nGFuNTeJL0jWK3MJOm69xJhCTpzgd4',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="overflow-x-clip">
      <body className="font-sans bg-[#F7F4EF] text-[#14110E] antialiased overflow-x-clip min-h-screen">
        {children}
      </body>
    </html>
  )
}
