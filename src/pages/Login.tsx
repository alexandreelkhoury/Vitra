import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Eye, EyeOff, Flame, Activity, Zap, Shield } from 'lucide-react'

type Mode = 'login' | 'signup' | 'reset'

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  if (score <= 1) return { score, label: 'Weak', color: '#ef4444' }
  if (score <= 2) return { score, label: 'Fair', color: '#f97316' }
  if (score <= 3) return { score, label: 'Good', color: '#eab308' }
  return { score, label: 'Strong', color: '#10b981' }
}

const FEATURES = [
  { icon: Activity, text: 'Track meals, calories & macros' },
  { icon: Zap,      text: 'Monitor fasting & energy' },
  { icon: Shield,   text: 'Your data, private & secure' },
]

export function Login() {
  const [mode, setMode]               = useState<Mode>('login')
  const [email, setEmail]             = useState('')
  const [password, setPassword]       = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]             = useState('')
  const [loading, setLoading]         = useState(false)
  const [done, setDone]               = useState(false)
  const [doneMessage, setDoneMessage] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  const strength = getPasswordStrength(password)

  function switchMode(m: Mode) {
    setMode(m)
    setError('')
    setDone(false)
    setPassword('')
    setShowPassword(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')

    if (mode === 'reset') {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (err) setError(err.message)
      else {
        setDoneMessage('Password reset link sent — check your email.')
        setDone(true)
      }
      setLoading(false)
      return
    }

    if (mode === 'signup' && password.length < 8) {
      setError('Password must be at least 8 characters.')
      setLoading(false)
      return
    }

    const { error: err } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })

    if (err) setError(err.message)
    else if (mode === 'signup') {
      setDoneMessage('Account created! Check your email to confirm your address.')
      setDone(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">

      {/* ── Left branding panel (desktop only) ── */}
      <div className="hidden lg:flex flex-col justify-between w-[400px] shrink-0 p-10 relative overflow-hidden border-r border-[#1a1a2e]">
        {/* Ambient glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-indigo-600/10 blur-[100px]" />
          <div className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full bg-violet-600/8 blur-[80px]" />
          {/* Subtle grid */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Flame size={17} className="text-white" />
          </div>
          <span
            className="font-bold text-slate-100 text-lg"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: '-0.01em' }}
          >
            VITRA
          </span>
        </div>

        {/* Hero copy */}
        <div className="relative">
          <p className="text-slate-500 text-[10px] font-semibold tracking-[0.2em] uppercase mb-4">
            Your health, your data
          </p>
          <h2
            className="text-[2.6rem] font-bold text-slate-100 leading-[1.1] mb-7"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: '-0.02em' }}
          >
            Track every metric<br />that matters.
          </h2>
          <div className="space-y-3">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                  <Icon size={13} className="text-indigo-400" />
                </div>
                <span className="text-sm text-slate-400">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[11px] text-slate-700">© 2026 Vitra · Built for your health</p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[340px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Flame size={15} className="text-white" />
            </div>
            <span
              className="font-bold text-slate-100"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              VITRA
            </span>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-xl font-bold text-slate-100 mb-1">
              {mode === 'login'  ? 'Welcome back'    :
               mode === 'signup' ? 'Create account'  :
                                   'Reset password'  }
            </h1>
            <p className="text-sm text-slate-500">
              {mode === 'login'  ? 'Sign in to your Vitra account'       :
               mode === 'signup' ? 'Start tracking your health today'    :
                                   "We'll send you a reset link"         }
            </p>
          </div>

          {/* Success state */}
          {done ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-5 text-center">
              <p className="text-sm text-emerald-400 font-medium">{doneMessage}</p>
              <button
                onClick={() => switchMode('login')}
                className="mt-3 text-xs text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-2 cursor-pointer"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" noValidate>

              {/* Email */}
              <div>
                <label className="label mb-1.5 block">Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>

              {/* Password (hidden on reset mode) */}
              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="label">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      className="input pr-10"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={mode === 'signup' ? 8 : 6}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>

                  {/* Password strength — signup only */}
                  {mode === 'signup' && password.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="h-0.5 flex-1 rounded-full transition-all duration-300"
                            style={{
                              backgroundColor:
                                i <= strength.score - 1 ? strength.color : '#252535',
                            }}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-medium" style={{ color: strength.color }}>
                        {strength.label}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Error */}
              {error && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    {mode === 'reset'  ? 'Sending…'   :
                     mode === 'login'  ? 'Signing in…' :
                                        'Creating…'   }
                  </span>
                ) : (
                  mode === 'login'  ? 'Sign in'          :
                  mode === 'signup' ? 'Create account'   :
                                     'Send reset link'
                )}
              </button>

              {/* Mode switcher */}
              <p className="text-center text-xs text-slate-500">
                {mode === 'login' ? (
                  <>
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                  >
                    ← Back to sign in
                  </button>
                )}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
