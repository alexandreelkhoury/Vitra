import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useT } from '../../lib/useT'

interface Props {
  data: { date: string; cigarettes: number }[]
}

export function CigarettesChart({ data }: Props) {
  const t = useT()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    const v = payload[0]?.value
    return (
      <div className="card-elevated px-3 py-2 text-xs shadow-xl">
        <p className="text-slate-400 mb-1">{label}</p>
        <p className="text-red-400 font-medium">{v} {v !== 1 ? t.charts.cigarettes : t.charts.cigarette}</p>
      </div>
    )
  }

  const last14 = data.slice(-14)
  return (
    <div className="card p-4">
      <p className="label mb-4">{t.charts.cigarettes14}</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={last14} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} interval={2} />
          <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e1e2e' }} />
          <Bar dataKey="cigarettes" fill="#ef4444" fillOpacity={0.8} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
