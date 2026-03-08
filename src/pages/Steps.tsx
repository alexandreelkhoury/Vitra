import { useState } from 'react'
import { Footprints, Flame, TrendingUp } from 'lucide-react'
import { useSteps, useLogSteps } from '../hooks/useSteps'
import { useProfile } from '../hooks/useProfile'
import { getToday, getLast30Days, formatDay } from '../lib/calculations'
import { useT } from '../lib/useT'

const GOAL = 10000

function stepsToKcal(steps: number, weightKg: number): number {
  return Math.round(steps * weightKg * 0.0005)
}

function stepsToKm(steps: number): number {
  return Math.round((steps * 0.762) / 100) / 10
}

export function Steps() {
  const t = useT()
  const { data: stepsEntries = [] } = useSteps()
  const { data: profile } = useProfile()
  const logSteps = useLogSteps()
  const today = getToday()
  const todayEntry = stepsEntries.find(e => e.date === today)
  const todaySteps = todayEntry?.steps ?? 0
  const [input, setInput] = useState(todaySteps > 0 ? String(todaySteps) : '')

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const val = Number(input)
    if (!val || val < 0) return
    logSteps.mutate({ date: today, steps: val })
  }

  const progress = Math.min((todaySteps / GOAL) * 100, 100)
  const last14 = getLast30Days().slice(-14)
  const weightKg = profile?.weight ?? 75

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-2xl">
      <div className="card p-5">
        <p className="label mb-4">{t.steps.title}</p>
        <div className="flex items-center gap-6 mb-5">
          <div className={`relative w-24 h-24 flex-shrink-0 ${progress >= 100 ? 'ring-achieved' : ''}`}>
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e1e2e" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke={progress >= 100 ? '#10b981' : '#6366f1'} strokeWidth="3" strokeDasharray={`${progress} 100`} strokeLinecap="round" className="transition-all duration-500" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold text-slate-100 tabular-nums leading-none">
                {progress >= 100 ? '✓' : `${Math.round(progress)}%`}
              </span>
            </div>
          </div>
          <div className="flex-1">
            <div className="text-3xl font-bold text-slate-100 tabular-nums">{todaySteps.toLocaleString()}</div>
            <div className="text-sm text-slate-500">/ {GOAL.toLocaleString()} {t.steps.goalUnit}</div>
            <div className="flex gap-4 mt-3">
              <div>
                <div className="text-sm font-semibold text-orange-400">{stepsToKcal(todaySteps, weightKg)} kcal</div>
                <div className="text-xs text-slate-600">{t.steps.burned}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-blue-400">{stepsToKm(todaySteps)} km</div>
                <div className="text-xs text-slate-600">{t.steps.distance}</div>
              </div>
            </div>
          </div>
        </div>
        <form onSubmit={handleSave} className="flex gap-2">
          <input className="input flex-1" type="number" min="0" max="99999" placeholder={t.steps.inputPlaceholder} value={input} onChange={e => setInput(e.target.value)} />
          <button type="submit" className="btn-primary"><Footprints size={13} /> {t.steps.save}</button>
        </form>
      </div>

      <div className="card p-4">
        <p className="label mb-3">{t.steps.quickAdd}</p>
        <div className="flex flex-wrap gap-2">
          {[2000, 5000, 7500, 10000, 12000, 15000].map(v => (
            <button key={v} onClick={() => { setInput(String(v)); logSteps.mutate({ date: today, steps: v }) }}
              className="px-3 py-2 rounded-lg bg-[#1c1c26] border border-[#252535] text-slate-300 text-xs font-medium hover:border-indigo-500/40 hover:text-indigo-400 transition-all cursor-pointer">
              {v.toLocaleString()} {t.steps.stepsLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <p className="label mb-3 flex items-center gap-2"><TrendingUp size={13} /> {t.steps.history14}</p>
        <div className="space-y-2">
          {last14.slice().reverse().map(date => {
            const entry = stepsEntries.find(e => e.date === date)
            const steps = entry?.steps ?? 0
            const pct = Math.min((steps / GOAL) * 100, 100)
            const isToday = date === today
            return (
              <div key={date} className="flex items-center gap-3">
                <span className={`text-xs w-16 flex-shrink-0 ${isToday ? 'text-indigo-400 font-medium' : 'text-slate-500'}`}>
                  {isToday ? t.steps.todayShort : formatDay(date)}
                </span>
                <div className="flex-1 h-2 bg-[#1e1e2e] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${pct >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
                </div>
                <span className={`text-xs tabular-nums w-16 text-right flex-shrink-0 ${steps === 0 ? 'text-slate-700' : 'text-slate-300'}`}>
                  {steps === 0 ? '—' : steps.toLocaleString()}
                </span>
                {steps > 0 && <span className="text-xs flex-shrink-0">{pct >= 100 ? <Flame size={12} className="text-emerald-400" /> : null}</span>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
