export default function PublicRootLoading() {
  return (
    <div className="min-h-[75svh] flex items-center justify-center bg-[#F7F4EF] px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="w-9 h-9 border-2 border-stone-300 border-t-[#C59B5F] rounded-full animate-spin" />
        <p className="font-serif text-stone-600 text-sm tracking-wide">
          Loading Shree Vishwakarma...
        </p>
      </div>
    </div>
  )
}
