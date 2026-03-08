import { useState, useEffect } from 'react'
import { useStore } from './store/useStore'
import { supabase } from './lib/supabase'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Dashboard } from './pages/Dashboard'
import { Meals } from './pages/Meals'
import { Supplements } from './pages/Supplements'
import { Fasting } from './pages/Fasting'
import { Cigarettes } from './pages/Cigarettes'
import { Weight } from './pages/Weight'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import { Steps } from './pages/Steps'
import { Water } from './pages/Water'
import { Login } from './pages/Login'

const PAGES: Record<string, React.ReactElement> = {
  dashboard:   <Dashboard />,
  meals:       <Meals />,
  supplements: <Supplements />,
  fasting:     <Fasting />,
  cigarettes:  <Cigarettes />,
  weight:      <Weight />,
  steps:       <Steps />,
  water:       <Water />,
  analytics:   <Analytics />,
  settings:    <Settings />,
}

export default function App() {
  const [session, setSession] = useState<boolean | null>(null)
  const { activeTab } = useStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(!!data.session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(!!sess)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (session === null) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!session) return <Login />

  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0">
        <TopBar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <ErrorBoundary>
            {PAGES[activeTab] ?? <Dashboard />}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
