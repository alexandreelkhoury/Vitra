import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import type { Meal, FastSession } from '../../types'
import { computeFastSessions, getLast30Days, formatDay } from '../../lib/calculations'
import { useT } from '../../lib/useT'

interface Props {
  meals: Meal[]
  sessions?: FastSession[]
}

export function FastingChart({ meals, sessions: sessionsProp }: Props) {
  const t = useT()
  const sessions = sessionsProp ?? computeFastSessions(meals)
  const days = getLast30Days()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card-elevated px-3 py-2 text-xs shadow-xl">
        <p className="text-slate-400 mb-1">{label}</p>
        <p className="text-blue-400 font-medium">{payload[0]?.value?.toFixed(1)}{t.charts.fastingHours}</p>
      </div>
    )
  }

  const data = days.map((d) => {
    const daySessions = sessions.filter((s) => s.start.startsWith(d))
    const maxFast = daySessions.reduce((max, s) => Math.max(max, s.durationHours ?? 0), 0)
    return { date: formatDay(d), hours: maxFast }
  })

  const last14 = data.slice(-14)

  return (
    <div className="card p-4">
      <p className="label mb-4">{t.charts.fasting14}</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={last14} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={2} />
          <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e1e2e' }} />
          <ReferenceLine y={16} stroke="#6366f1" strokeDasharray="4 4" strokeWidth={1} label={{ value: '16h', fill: '#6366f1', fontSize: 9 }} />
          <Bar dataKey="hours" fill="#3b82f6" fillOpacity={0.8} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-slate-700 mt-2">{t.charts.fastingGoalLine}</p>
    </div>
  )
}
