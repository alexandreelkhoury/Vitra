import { Cigarette, Trash2 } from 'lucide-react'
import { useCigarettes, useAddCigarette, useRemoveCigarette } from '../hooks/useCigarettes'
import { getToday, formatTime, formatDay, groupByDay, getLast30Days } from '../lib/calculations'
import { CigarettesChart } from '../components/charts/CigarettesChart'
import { useT } from '../lib/useT'

export function Cigarettes() {
  const t = useT()
  const { data: cigaretteLogs = [] } = useCigarettes()
  const addCigarette = useAddCigarette()
  const removeCigarette = useRemoveCigarette()

  const today = getToday()
  const todayLogs = cigaretteLogs
    .filter(c => c.timestamp.startsWith(today))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const days = getLast30Days()
  const byDay = groupByDay(cigaretteLogs)
  const cigsData = days.map(d => ({ date: formatDay(d), cigarettes: (byDay[d] || []).length }))

  const last7 = days.slice(-7).map(d => (byDay[d] || []).length)
  const avg7 = last7.length > 0
    ? last7.reduce((s, n) => s + n, 0) / (last7.filter(n => n > 0).length || 1)
    : 0

  const historyDays = days.slice(-14).reverse().filter(d => d !== today)

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-4xl">
      <div className="card p-6 flex flex-col items-center gap-4">
        <p className="text-slate-500 text-sm">{t.cigarettes.tapToLog}</p>
        <button
          onClick={() => addCigarette.mutate()}
          className="w-28 h-28 rounded-full bg-red-500/10 border-2 border-red-500/30 flex flex-col items-center justify-center gap-1 hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200 cursor-pointer group active:scale-95"
        >
          <Cigarette size={32} className="text-red-400 group-hover:scale-110 transition-transform" />
          <span className="text-red-400 text-xs font-semibold">{t.cigarettes.addCigarette}</span>
        </button>
        <div className="flex items-center gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-red-400 tabular-nums">{todayLogs.length}</div>
            <div className="text-xs text-slate-500">{t.cigarettes.todayLabel}</div>
          </div>
          <div className="w-px h-8 bg-[#252535]" />
          <div>
            <div className="text-3xl font-bold text-slate-400 tabular-nums">{avg7.toFixed(1)}</div>
            <div className="text-xs text-slate-500">{t.cigarettes.avg7Label}</div>
          </div>
        </div>
      </div>

      <CigarettesChart data={cigsData} />

      <div className="card p-4">
        <p className="label mb-3">{t.cigarettes.todaysLog} ({todayLogs.length})</p>
        {todayLogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Cigarette size={20} className="text-emerald-600" /></div>
            <p className="text-emerald-600 text-sm font-medium">{t.cigarettes.noneToday}</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {todayLogs.map((log, i) => (
              <div key={log.id} className="flex flex-col items-center gap-1 p-2 rounded-lg bg-[#1a1a24] border border-[#252535] group relative">
                <Cigarette size={14} className="text-red-400" />
                <span className="text-[10px] text-slate-500 font-mono">{formatTime(log.timestamp)}</span>
                <span className="text-[10px] text-slate-700">#{todayLogs.length - i}</span>
                <button
                  onClick={() => removeCigarette.mutate(log.id)}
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

      <div className="card p-4">
        <p className="label mb-3">{t.cigarettes.history14}</p>
        <div className="space-y-2">
          {historyDays.map(d => {
            const count = (byDay[d] || []).length
            const pct = Math.min((count / 20) * 100, 100)
            return (
              <div key={d} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-14 shrink-0">{formatDay(d)}</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#1e1e2e]">
                  <div className="h-full rounded-full bg-red-500/70 transition-all duration-300" style={{ width: `${pct}%` }} />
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
