import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useMeals } from '../hooks/useMeals'
import { useCigarettes } from '../hooks/useCigarettes'
import { useSupplements } from '../hooks/useSupplements'
import { useProfile } from '../hooks/useProfile'
import { useGoals } from '../hooks/useGoals'
import {
  calculateMaintenance,
  getLast30Days,
  getMealsForDate,
  sumMacros,
  formatDay,
  computeFastSessions,
} from '../lib/calculations'
import { useT } from '../lib/useT'

const tooltip = (unit: string) =>
  ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card-elevated px-3 py-2 text-xs shadow-xl">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value} {unit}
          </p>
        ))}
      </div>
    )
  }

export function Analytics() {
  const { data: meals = [] } = useMeals()
  const { data: cigaretteLogs = [] } = useCigarettes()
  const { data: supplementLogs = [] } = useSupplements()
  const { data: profile } = useProfile()
  const { data: goals } = useGoals()
  const t = useT()

  const maintenance = profile ? calculateMaintenance(profile) : goals?.calories ?? 0
  const days = getLast30Days()
  const sessions = computeFastSessions(meals)

  // Single pass over all 30 days for deficit data + avg
  let deficitSum = 0
  let deficitCount = 0
  const deficitData = days.map((d) => {
    const macros = sumMacros(getMealsForDate(meals, d))
    const deficit = macros.calories > 0 && maintenance > 0 ? maintenance - macros.calories : null
    if (deficit !== null) { deficitSum += deficit; deficitCount++ }
    return { date: formatDay(d), deficit }
  })

  // Last 14 days macro breakdown
  const macrosData = days.slice(-14).map((d) => {
    const { protein, carbs, fat } = sumMacros(getMealsForDate(meals, d))
    return { date: formatDay(d), protein, carbs, fat }
  })

  // Supplement frequency
  const suppFreq: Record<string, number> = {}
  supplementLogs.forEach((s) => {
    suppFreq[s.name] = (suppFreq[s.name] ?? 0) + 1
  })
  const suppData = Object.entries(suppFreq)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))

  // Fasting by day
  const fastingByDay: Record<string, number> = {}
  sessions.forEach((s) => {
    const day = s.start.split('T')[0]
    fastingByDay[day] = Math.max(fastingByDay[day] ?? 0, s.durationHours ?? 0)
  })
  const fastingData = days.slice(-14).map((d) => ({
    date: formatDay(d),
    hours: fastingByDay[d] ?? 0,
  }))

  // Overall stats
  const totalCals = meals.reduce((s, m) => s + m.calories, 0)
  const totalCigs = cigaretteLogs.length
  const totalFastSessions = sessions.filter((s) => (s.durationHours ?? 0) >= 16).length
  const avgDeficit = deficitCount > 0 ? deficitSum / deficitCount : 0

  return (
    <div className="flex flex-col gap-5 max-w-6xl">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: t.analytics.totalCalories,
            value: `${(totalCals / 1000).toFixed(0)}k kcal`,
            sub: `${meals.length} ${t.analytics.entries}`,
          },
          {
            label: t.analytics.avgDeficit,
            value: `${avgDeficit > 0 ? '−' : '+'}${Math.abs(avgDeficit).toFixed(0)} kcal`,
            sub: avgDeficit > 0 ? t.analytics.inDeficit : t.analytics.inSurplus,
          },
          {
            label: t.analytics.fastingSessions,
            value: totalFastSessions,
            sub: `${t.analytics.outOf} ${sessions.length} ${t.analytics.sessions}`,
          },
          {
            label: t.analytics.totalCigs,
            value: totalCigs,
            sub: `${(totalCigs / 30).toFixed(1)}${t.analytics.perDayAvg}`,
          },
        ].map(({ label, value, sub }) => (
          <div key={label} className="card p-4">
            <p className="label mb-2">{label}</p>
            <p className="stat-value">{value}</p>
            <p className="stat-label mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Macros */}
      <div className="card p-4">
        <p className="label mb-4">{t.analytics.macros14}</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={macrosData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={2} />
            <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip content={tooltip('g')} />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
            <Bar dataKey="protein" name={t.common.protein} stackId="a" fill="#3b82f6" fillOpacity={0.85} radius={[0, 0, 0, 0]} />
            <Bar dataKey="carbs" name={t.common.carbs} stackId="a" fill="#eab308" fillOpacity={0.85} />
            <Bar dataKey="fat" name={t.common.fat} stackId="a" fill="#22c55e" fillOpacity={0.85} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Deficit over time */}
      <div className="card p-4">
        <p className="label mb-4">{t.analytics.deficit30}</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={deficitData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="defGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={6} />
            <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip content={tooltip('kcal')} />
            <Area type="monotone" dataKey="deficit" name={t.analytics.deficit} stroke="#22c55e" strokeWidth={2} fill="url(#defGrad)" dot={false} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Supplement frequency */}
        <div className="card p-4">
          <p className="label mb-4">{t.analytics.suppFreq}</p>
          {suppData.length === 0 ? (
            <p className="text-slate-600 text-sm py-8 text-center">{t.common.noData}</p>
          ) : (
            <div className="space-y-2.5">
              {suppData.map(({ name, count }) => {
                const pct = Math.min((count / 30) * 100, 100)
                return (
                  <div key={name} className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-20 shrink-0">{name}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#1e1e2e]">
                      <div className="h-full rounded-full bg-indigo-500/70" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-slate-500 w-8 text-right tabular-nums">{count}x</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Fasting chart */}
        <div className="card p-4">
          <p className="label mb-4">{t.analytics.fasting14}</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={fastingData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={2} />
              <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip content={tooltip('h')} />
              <Bar dataKey="hours" name={t.analytics.fastingLabel} fill="#3b82f6" fillOpacity={0.8} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
