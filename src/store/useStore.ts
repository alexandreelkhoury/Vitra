import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang } from '../lib/i18n'

// UI-only state — all server state is managed by React Query
interface UIState {
  activeTab: string
  language: Lang
  setActiveTab: (tab: string) => void
  setLanguage: (lang: Lang) => void
}

export const useStore = create<UIState>()(
  persist(
    (set) => ({
      activeTab: 'dashboard',
      language: 'fr',
      setActiveTab: (tab) => set({ activeTab: tab }),
      setLanguage:  (lang) => set({ language: lang }),
    }),
    {
      name: 'vitra-ui',
      partialize: (s) => ({ language: s.language }),
    }
  )
)
