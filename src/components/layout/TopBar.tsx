import { Menu } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { useT } from '../../lib/useT'

interface Props {
  onMenuToggle: () => void
}

export function TopBar({ onMenuToggle }: Props) {
  const { activeTab, language, setLanguage } = useStore()
  const t = useT()

  const tabTitles: Record<string, string> = {
    dashboard: t.topbar.dashboard,
    meals: t.topbar.meals,
    supplements: t.topbar.supplements,
    fasting: t.topbar.fasting,
    cigarettes: t.topbar.cigarettes,
    weight: t.topbar.weight,
    steps: t.topbar.steps,
    water: t.topbar.water,
    analytics: t.topbar.analytics,
    settings: t.topbar.settings,
  }

  const today = new Date().toLocaleDateString(t.topbar.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <header className="h-14 border-b border-[#1e1e2e] bg-[#0d0d15]/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          aria-label={t.topbar.openMenu}
          className="md:hidden w-9 h-9 rounded-lg bg-[#1c1c26] border border-[#252535] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
        >
          <Menu size={15} />
        </button>
        <div>
          <h1 className="text-sm font-semibold text-slate-200 leading-tight">
            {tabTitles[activeTab] ?? activeTab}
          </h1>
          <p className="text-[11px] text-slate-600 capitalize hidden sm:block">{today}</p>
        </div>
      </div>

      {/* Language toggle */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#1c1c26] border border-[#252535]">
          <button
            onClick={() => setLanguage('fr')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200 cursor-pointer ${
              language === 'fr'
                ? 'bg-indigo-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            FR
          </button>
          <button
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200 cursor-pointer ${
              language === 'en'
                ? 'bg-indigo-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  )
}
