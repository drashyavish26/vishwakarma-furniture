/** @type {import('next').NextConfig} */
const remotePatterns = [
  {
    protocol: 'https',
    hostname: '*.supabase.co',
    pathname: '/storage/v1/object/public/**',
  },
  {
    protocol: 'https',
    hostname: '**.r2.dev',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: '**.r2.cloudflarestorage.com',
    pathname: '/**',
  },
]

if (process.env.R2_PUBLIC_URL) {
  try {
    const parsed = new URL(process.env.R2_PUBLIC_URL)
    if (!parsed.hostname.endsWith('.r2.dev') && !parsed.hostname.endsWith('.r2.cloudflarestorage.com')) {
      remotePatterns.push({
        protocol: 'https',
        hostname: parsed.hostname,
        pathname: '/**',
      })
    }
  } catch {
    // Ignore invalid R2_PUBLIC_URL during config load
  }
}

const nextConfig = {
  images: {
    remotePatterns,
  },
}

export default nextConfig
