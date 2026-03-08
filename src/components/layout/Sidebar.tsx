import {
  LayoutDashboard,
  Utensils,
  Pill,
  Cigarette,
  Timer,
  Scale,
  BarChart3,
  Settings,
  Flame,
  X,
  Footprints,
  Droplets,
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { cn } from '../../lib/calculations'
import { useT } from '../../lib/useT'

const NAV_IDS = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'meals', icon: Utensils },
  { id: 'supplements', icon: Pill },
  { id: 'fasting', icon: Timer },
  { id: 'cigarettes', icon: Cigarette },
  { id: 'weight', icon: Scale },
  { id: 'steps', icon: Footprints },
  { id: 'water', icon: Droplets },
  { id: 'analytics', icon: BarChart3 },
  { id: 'settings', icon: Settings },
] as const

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: Props) {
  const { activeTab, setActiveTab } = useStore()
  const t = useT()

  const navLabels: Record<string, string> = {
    dashboard: t.nav.dashboard,
    meals: t.nav.meals,
    supplements: t.nav.supplements,
    fasting: t.nav.fasting,
    cigarettes: t.nav.cigarettes,
    weight: t.nav.weight,
    steps: t.nav.steps,
    water: t.nav.water,
    analytics: t.nav.analytics,
    settings: t.nav.settings,
  }

  function handleNav(id: string) {
    setActiveTab(id)
    onClose()
  }

  return (
    <aside
      className={cn(
        'flex-shrink-0 bg-[#0d0d15] border-r border-[#1e1e2e] flex flex-col',
        'fixed inset-y-0 left-0 z-40 w-72',
        'transition-transform duration-300 ease-out',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'md:relative md:w-56 md:translate-x-0 md:inset-auto md:z-auto'
      )}
    >
      {/* Logo */}
      <div className="h-14 flex items-center gap-2.5 px-5 border-b border-[#1e1e2e] flex-shrink-0">
        <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Flame size={14} className="text-white" />
        </div>
        <span className="font-semibold text-sm text-slate-100 tracking-tight">Vitra</span>
        <button
          onClick={onClose}
          aria-label={t.topbar.closeMenu}
          className="ml-auto md:hidden w-8 h-8 rounded-lg bg-[#1c1c26] border border-[#252535] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_IDS.map(({ id, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              onClick={() => handleNav(id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer',
                'min-h-[44px] md:min-h-0 md:py-2',
                active
                  ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 shadow-sm shadow-indigo-500/10 border-l-2 border-l-indigo-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-[#1a1a26] border border-transparent'
              )}
            >
              <Icon
                size={15}
                className={cn(
                  'flex-shrink-0 transition-colors',
                  active ? 'text-indigo-400' : 'text-slate-600'
                )}
              />
              {navLabels[id]}
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#1e1e2e] flex-shrink-0">
        <p className="text-[10px] text-slate-700 font-mono">Personal tracker v1.0</p>
      </div>
    </aside>
  )
}
