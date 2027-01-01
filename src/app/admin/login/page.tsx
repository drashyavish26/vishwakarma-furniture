'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react'

function formatAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Double-check your details or click "Forgot your password?" below.'
  }
  if (lower.includes('email not confirmed')) {
    return 'This account is not confirmed yet. Confirm it via the email link or enable Auto Confirm in Supabase Users.'
  }
  if (lower.includes('rate limit') || lower.includes('too many')) {
    return 'Too many attempts. Please wait a minute before trying again.'
  }
  if (lower.includes('fetch') || lower.includes('network')) {
    return 'Could not reach the authentication server. Check your internet connection and Supabase settings.'
  }
  return message
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [forgotMode, setForgotMode] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid owner email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })
      if (signInError) {
        setError(formatAuthError(signInError.message))
        setLoading(false)
        return
      }
      router.push('/admin')
      router.refresh()
    } catch {
      setError('Unable to sign in right now. Please check your connection and try again.')
      setLoading(false)
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter the valid email address registered for your owner account.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      })
      if (resetError) {
        setError(formatAuthError(resetError.message))
        setLoading(false)
        return
      }
      setResetSent(true)
      setLoading(false)
    } catch {
      setError('Could not send the reset email right now. Please try again shortly.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#EFEAE2] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-[#14110E] mb-1">Shree Vishwakarma</h1>
          <p className="text-[#8B6730] text-xs font-semibold tracking-widest uppercase">Owner Dashboard</p>
        </div>

        <div className="bg-white rounded-sm shadow-lg shadow-[#14110E]/10 p-8 border border-stone-300">
          {!forgotMode ? (
            <>
              <h2 className="font-serif text-2xl text-[#14110E] mb-6">Sign In</h2>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm mb-5 text-sm leading-relaxed"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <form onSubmit={handleLogin} noValidate className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="admin-label">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value)
                        if (error) setError(null)
                      }}
                      placeholder="owner@example.com"
                      className="admin-input pl-9"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="login-password" className="admin-label">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => {
                        setPassword(e.target.value)
                        if (error) setError(null)
                      }}
                      placeholder="••••••••"
                      className="admin-input pl-9 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(s => !s)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-[#14110E]"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2 whitespace-nowrap disabled:opacity-60">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
              <button
                type="button"
                onClick={() => { setForgotMode(true); setError(null) }}
                className="text-[#8B6730] text-sm font-medium mt-4 w-full text-center hover:text-[#14110E] transition-colors"
              >
                Forgot your password?
              </button>
            </>
          ) : (
            <>
              <h2 className="font-serif text-2xl text-[#14110E] mb-2">Reset Password</h2>
              {resetSent ? (
                <div className="text-center py-6">
                  <p className="text-stone-700 text-sm mb-4 leading-relaxed">
                    Password reset email sent! Check your inbox and spam folder for the recovery link.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setForgotMode(false); setResetSent(false); setError(null) }}
                    className="btn-secondary text-sm whitespace-nowrap"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <>
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-sm mb-4 text-sm leading-relaxed"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                  <form onSubmit={handleForgot} noValidate className="space-y-4 mt-4">
                    <div>
                      <label htmlFor="reset-email" className="admin-label">Email Address</label>
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={email}
                        onChange={e => {
                          setEmail(e.target.value)
                          if (error) setError(null)
                        }}
                        placeholder="owner@example.com"
                        className="admin-input"
                      />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 whitespace-nowrap disabled:opacity-60">
                      {loading ? 'Sending...' : 'Send Reset Email'}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => { setForgotMode(false); setError(null) }}
                    className="text-[#8B6730] text-sm font-medium mt-4 w-full text-center hover:text-[#14110E] transition-colors"
                  >
                    Back to Sign In
                  </button>
                </>
              )}
            </>
          )}
        </div>
        <p className="text-center text-xs text-stone-600 mt-6">Owner access only. No public registration.</p>
      </div>
    </div>
  )
}
