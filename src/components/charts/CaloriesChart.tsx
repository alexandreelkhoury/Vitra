import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { useT } from '../../lib/useT'

interface Props {
  data: { date: string; calories: number; maintenance: number }[]
}

export function CaloriesChart({ data }: Props) {
  const t = useT()
  const maintenance = data[0]?.maintenance ?? 2000

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card-elevated px-3 py-2 text-xs shadow-xl">
        <p className="text-slate-400 mb-1">{label}</p>
        <p className="text-orange-400 font-medium">{payload[0]?.value?.toLocaleString()} kcal</p>
        <p className="text-slate-500">{t.charts.maintenanceShort} {payload[0]?.payload?.maintenance?.toLocaleString()} kcal</p>
      </div>
    )
  }

  return (
    <div className="card p-4">
      <p className="label mb-4">{t.charts.calories30}</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={6} />
          <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={maintenance} stroke="#6366f1" strokeDasharray="4 4" strokeWidth={1} />
          <Area
            type="monotone"
            dataKey="calories"
            stroke="#f97316"
            strokeWidth={2}
            fill="url(#calGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#f97316', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-slate-700 mt-2">{t.charts.maintenanceLine} ({maintenance.toLocaleString()} kcal)</p>
    </div>
  )
}
