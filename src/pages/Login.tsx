import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Flame } from 'lucide-react'

export function Login() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const fn = mode === 'login'
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password })

    const { error: err } = await fn
    if (err) setError(err.message)
    else if (mode === 'signup') setDone(true)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Flame size={22} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-100">Vitra</h1>
          <p className="text-sm text-slate-500">Your personal health tracker</p>
        </div>

        <div className="card p-6">
          {done ? (
            <div className="text-center py-4">
              <p className="text-emerald-400 font-medium">Check your email to confirm your account.</p>
            </div>
          ) : (
            <>
              {/* Tab toggle */}
              <div className="flex mb-5 p-0.5 rounded-lg bg-[#1c1c26] border border-[#252535]">
                {(['login', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError('') }}
                    className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 cursor-pointer capitalize ${
                      mode === m ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {m === 'login' ? 'Sign in' : 'Sign up'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="label mb-1.5 block">Email</label>
                  <input
                    className="input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label mb-1.5 block">Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                {error && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Loading…' : mode === 'login' ? 'Sign in' : 'Create account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
