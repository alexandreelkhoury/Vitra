import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { WeightEntry } from '../../types'
import { useT, useFormatters } from '../../lib/useT'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card-elevated px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-purple-400 font-medium">{payload[0]?.value} kg</p>
    </div>
  )
}

export function WeightChart({ data }: { data: WeightEntry[] }) {
  const t = useT()
  const { formatDate } = useFormatters()
  const sorted = [...data]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .slice(-30)
    .map((w) => ({ date: formatDate(w.timestamp), weight: w.weight }))

  return (
    <div className="card p-4">
      <p className="label mb-4">{t.charts.weightCurve}</p>
      {sorted.length === 0 ? (
        <div className="h-[200px] flex items-center justify-center text-slate-600 text-sm">
          {t.charts.noWeightData}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={sorted} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={Math.floor(sorted.length / 5)} />
            <YAxis
              tick={{ fill: '#475569', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#a855f7"
              strokeWidth={2}
              dot={{ r: 3, fill: '#a855f7', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#a855f7', strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
