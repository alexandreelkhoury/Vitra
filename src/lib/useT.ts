import { useStore } from '../store/useStore'
import { translations } from './i18n'
import { formatDate as _fd, formatTime as _ft, formatDay as _fday } from './calculations'

export function useT() {
  const language = useStore((s) => s.language)
  return translations[language]
}

export function useFormatters() {
  const locale = useStore((s) => translations[s.language].topbar.locale)
  return {
    formatDate: (iso: string) => _fd(iso, locale),
    formatTime: (iso: string) => _ft(iso, locale),
    formatDay: (date: string) => _fday(date, locale),
  }
}
