import { Metadata } from 'next'
import { ProductForm } from '@/components/admin/ProductForm'
import { FolderUploadPanel } from '@/components/admin/FolderUploadPanel'

export const metadata: Metadata = { title: 'New Product — Admin' }

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl md:text-3xl text-[#14110E] mb-2">Add Products</h1>
        <p className="text-sm text-stone-600">
          Upload an entire folder of category photos at once, or create an individual product entry below.
        </p>
      </div>

      <FolderUploadPanel />

      <div className="bg-white rounded-sm border border-stone-300 p-6 shadow-md shadow-[#14110E]/10">
        <h2 className="font-serif text-xl text-[#14110E] mb-5 pb-3 border-b border-stone-200">
          Single Product Upload
        </h2>
        <ProductForm />
      </div>
    </div>
  )
}
