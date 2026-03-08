import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/calculations'

interface Props {
  label: string
  value: string | number
  sub?: string
  icon: LucideIcon
  color?: 'indigo' | 'green' | 'red' | 'orange' | 'blue' | 'purple' | 'yellow'
  trend?: 'up' | 'down' | 'neutral'
}

const colors = {
  indigo: { bg: 'bg-indigo-500/10', icon: 'text-indigo-400', border: 'border-indigo-500/20', glow: 'group-hover:shadow-indigo-500/10' },
  green:  { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'group-hover:shadow-emerald-500/10' },
  red:    { bg: 'bg-red-500/10', icon: 'text-red-400', border: 'border-red-500/20', glow: 'group-hover:shadow-red-500/10' },
  orange: { bg: 'bg-orange-500/10', icon: 'text-orange-400', border: 'border-orange-500/20', glow: 'group-hover:shadow-orange-500/10' },
  blue:   { bg: 'bg-blue-500/10', icon: 'text-blue-400', border: 'border-blue-500/20', glow: 'group-hover:shadow-blue-500/10' },
  purple: { bg: 'bg-purple-500/10', icon: 'text-purple-400', border: 'border-purple-500/20', glow: 'group-hover:shadow-purple-500/10' },
  yellow: { bg: 'bg-yellow-500/10', icon: 'text-yellow-400', border: 'border-yellow-500/20', glow: 'group-hover:shadow-yellow-500/10' },
}

export function StatCard({ label, value, sub, icon: Icon, color = 'indigo', trend }: Props) {
  const c = colors[color]
  return (
    <div className={cn(
      'group card p-4 flex flex-col gap-3',
      'hover:border-[#363650] hover:bg-[#15151e]',
      'hover:shadow-lg transition-all duration-200',
      c.glow,
    )}>
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <div className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110',
          c.bg,
          `border ${c.border}`,
        )}>
          <Icon size={14} className={c.icon} />
        </div>
      </div>
      <div>
        <div className="stat-value">{value}</div>
        {sub && (
          <div className={cn(
            'text-xs mt-0.5',
            trend === 'up' ? 'text-emerald-400' :
            trend === 'down' ? 'text-red-400' :
            'text-slate-500',
          )}>
            {sub}
          </div>
        )}
      </div>
    </div>
  )
}
