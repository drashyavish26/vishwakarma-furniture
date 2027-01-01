import { redirect } from 'next/navigation'

interface PageProps {
  params: { slug: string }
  searchParams?: { sub?: string }
}

export default function CatalogueCategoryAliasPage({ params, searchParams }: PageProps) {
  const subQuery = searchParams?.sub ? `?sub=${encodeURIComponent(searchParams.sub)}` : ''
  redirect(`/categories/${params.slug}${subQuery}`)
}
