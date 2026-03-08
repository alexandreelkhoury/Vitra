import { Droplets, Trash2 } from 'lucide-react'
import { useWater, useAddWater, useRemoveWater } from '../hooks/useWater'
import { useGoals } from '../hooks/useGoals'
import { getToday, formatTime, getLast30Days, formatDay } from '../lib/calculations'
import { useT } from '../lib/useT'

export function Water() {
  const t = useT()
  const { data: waterLogs = [] } = useWater()
  const { data: goals } = useGoals()
  const addWater = useAddWater()
  const removeWater = useRemoveWater()

  const today = getToday()
  const todayLogs = waterLogs
    .filter(w => w.timestamp.startsWith(today))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const goalGlasses = goals?.water ?? 8
  const todayCount = todayLogs.length
  const pct = Math.min((todayCount / goalGlasses) * 100, 100)
  const achieved = todayCount >= goalGlasses

  const days = getLast30Days().slice(-7)
  const byDay = Object.fromEntries(
    days.map(d => [d, waterLogs.filter(w => w.timestamp.startsWith(d)).length])
  )

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-4xl">
      {/* Big button */}
      <div className="card p-6 flex flex-col items-center gap-4">
        <p className="text-slate-500 text-sm">{t.water.tapToLog}</p>
        <button
          onClick={() => addWater.mutate()}
          className={`w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer group active:scale-95 ${
            achieved
              ? 'bg-emerald-500/10 border-2 border-emerald-500/40 hover:bg-emerald-500/20'
              : 'bg-blue-500/10 border-2 border-blue-500/30 hover:bg-blue-500/20 hover:border-blue-500/50'
          }`}
        >
          <Droplets size={32} className={`${achieved ? 'text-emerald-400' : 'text-blue-400'} group-hover:scale-110 transition-transform`} />
          <span className={`text-xs font-semibold ${achieved ? 'text-emerald-400' : 'text-blue-400'}`}>{t.water.add}</span>
        </button>

        <div className="w-full max-w-xs">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>{todayCount} {todayCount === 1 ? t.water.glass : t.water.glasses}</span>
            <span>{goalGlasses} {t.water.goal}</span>
          </div>
          <div className="h-2 rounded-full bg-[#1e1e2e] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${achieved ? 'bg-emerald-500/80' : 'bg-blue-500/80'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-6 text-center">
          <div>
            <div className={`text-3xl font-bold tabular-nums ${achieved ? 'text-emerald-400' : 'text-blue-400'}`}>{todayCount}</div>
            <div className="text-xs text-slate-500">{t.water.todayLabel}</div>
          </div>
          <div className="w-px h-8 bg-[#252535]" />
          <div>
            <div className="text-3xl font-bold text-slate-400 tabular-nums">{goalGlasses}</div>
            <div className="text-xs text-slate-500">{t.water.goal}</div>
          </div>
        </div>
      </div>

      {/* Today's log */}
      <div className="card p-4">
        <p className="label mb-3">{t.water.todaysLog} ({todayCount})</p>
        {todayLogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Droplets size={20} className="text-blue-400" /></div>
            <p className="text-slate-500 text-sm">{t.water.noneToday}</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 xs:grid-cols-6 sm:grid-cols-8 gap-2">
            {todayLogs.map((log, i) => (
              <div key={log.id} className="flex flex-col items-center gap-1 p-2 rounded-lg bg-[#1a1a24] border border-[#252535] group relative">
                <Droplets size={14} className="text-blue-400" />
                <span className="text-[10px] text-slate-500 font-mono">{formatTime(log.timestamp)}</span>
                <span className="text-[10px] text-slate-700">#{todayLogs.length - i}</span>
                <button
                  onClick={() => removeWater.mutate(log.id)}
                  aria-label={t.common.delete}
                  className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-slate-700 hover:text-red-400 transition-all cursor-pointer"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-day history */}
      <div className="card p-4">
        <p className="label mb-3">{t.water.history7}</p>
        <div className="space-y-2">
          {days.slice().reverse().map(d => {
            const count = byDay[d] ?? 0
            const p = Math.min((count / goalGlasses) * 100, 100)
            return (
              <div key={d} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-14 shrink-0">{formatDay(d)}</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#1e1e2e]">
                  <div className={`h-full rounded-full transition-all duration-300 ${count >= goalGlasses ? 'bg-emerald-500/70' : 'bg-blue-500/70'}`} style={{ width: `${p}%` }} />
                </div>
                <span className="text-xs font-medium text-slate-400 w-6 text-right tabular-nums">{count}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
