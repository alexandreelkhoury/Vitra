import { Timer } from 'lucide-react'
import { useMeals } from '../hooks/useMeals'
import { computeFastSessions, getCurrentFastDuration } from '../lib/calculations'
import { FastingChart } from '../components/charts/FastingChart'
import { useState, useEffect } from 'react'
import { useT, useFormatters } from '../lib/useT'

function FastTimer({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState(0)
  const t = useT()

  useEffect(() => {
    const update = () => setElapsed(Date.now() - new Date(startedAt).getTime())
    update()
    const id = setInterval(update, 60000)
    return () => clearInterval(id)
  }, [startedAt])

  const h = Math.floor(elapsed / 3600000)
  const m = Math.floor((elapsed % 3600000) / 60000)
  const pct = Math.min((h / 16) * 100, 100)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-36 h-36 md:w-40 md:h-40">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#1e1e2e" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={h >= 16 ? '#22c55e' : '#3b82f6'} strokeWidth="8"
            strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 42}`}
            strokeDashoffset={`${2 * Math.PI * 42 * (1 - pct / 100)}`} className="transition-all duration-1000" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl md:text-3xl font-bold text-slate-100 tabular-nums">{h}h{m.toString().padStart(2, '0')}</span>
          <span className="text-xs text-slate-500">{t.fasting.inFast}</span>
        </div>
      </div>
      <div className={`text-sm font-medium ${h >= 16 ? 'text-emerald-400' : 'text-blue-400'}`}>
        {h >= 16 ? t.fasting.reached168 : `${16 - h}h${(60 - m) % 60}min ${t.fasting.for168}`}
      </div>
    </div>
  )
}

export function Fasting() {
  const t = useT()
  const { formatDate, formatTime } = useFormatters()
  const { data: meals = [] } = useMeals()

  const sessions = computeFastSessions(meals)
  const currentFast = getCurrentFastDuration(meals)
  const sortedMeals = [...meals].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  const lastMeal = sortedMeals[0]
  const avgFast = sessions.length > 0 ? sessions.reduce((s, f) => s + (f.durationHours ?? 0), 0) / sessions.length : 0
  const longestFast = sessions.reduce((max, s) => Math.max(max, s.durationHours ?? 0), 0)

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-4xl">
      <div className="card p-6 flex flex-col items-center gap-4">
        <p className="label">{t.fasting.currentFast}</p>
        {lastMeal ? (
          <>
            <FastTimer startedAt={lastMeal.timestamp} />
            <p className="text-xs text-slate-500 text-center">
              {t.fasting.lastMeal}:{' '}
              <span className="text-slate-300">{lastMeal.name}</span>{' '}
              {t.fasting.at}{' '}
              <span className="text-slate-300">{formatTime(lastMeal.timestamp)}</span>
            </p>
          </>
        ) : (
          <p className="text-slate-600 text-sm">{t.fasting.noMeals}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="card p-4"><p className="label mb-2">{t.fasting.currentFast}</p><p className="text-2xl font-bold text-blue-400 tabular-nums">{currentFast ? `${currentFast.toFixed(1)}h` : '—'}</p></div>
        <div className="card p-4"><p className="label mb-2">{t.fasting.average}</p><p className="text-2xl font-bold text-slate-200 tabular-nums">{avgFast > 0 ? `${avgFast.toFixed(1)}h` : '—'}</p></div>
        <div className="card p-4"><p className="label mb-2">{t.fasting.record}</p><p className="text-2xl font-bold text-emerald-400 tabular-nums">{longestFast > 0 ? `${longestFast.toFixed(1)}h` : '—'}</p></div>
      </div>

      <FastingChart meals={meals} sessions={sessions} />

      <div className="card p-4">
        <p className="label mb-3">{t.fasting.recentSessions}</p>
        {sessions.length === 0 ? (
          <p className="text-slate-600 text-sm py-4 text-center">{t.fasting.notEnoughMeals}</p>
        ) : (
          <div className="space-y-2">
            {[...sessions].reverse().slice(0, 10).map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1a1a24] border border-[#252535]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${(s.durationHours ?? 0) >= 16 ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-blue-500/10 border border-blue-500/20'}`}>
                    <Timer size={13} className={(s.durationHours ?? 0) >= 16 ? 'text-emerald-400' : 'text-blue-400'} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{formatDate(s.start)} — {formatDate(s.end!)}</p>
                    <p className="text-xs text-slate-600">{formatTime(s.start)} → {formatTime(s.end!)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  {(s.durationHours ?? 0) >= 16 && <span className="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hidden sm:inline-flex">16:8 ✓</span>}
                  <span className="text-sm font-bold text-blue-400 tabular-nums">{(s.durationHours ?? 0).toFixed(1)}h</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
