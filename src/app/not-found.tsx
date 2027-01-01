import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-6">
      <div className="text-center max-w-md w-full bg-white border border-stone-300 rounded-sm p-8 sm:p-10 shadow-lg shadow-[#14110E]/10">
        <p className="font-serif text-7xl sm:text-8xl text-[#8B6730] font-bold mb-3 tabular-slashed">
          404
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl text-[#14110E] mb-3">Page Not Found</h1>
        <p className="text-stone-600 text-sm sm:text-base mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/" className="btn-primary whitespace-nowrap">
            Go Home
          </Link>
          <Link href="/products" className="btn-secondary whitespace-nowrap">
            View Products
          </Link>
        </div>
      </div>
    </div>
  )
}
