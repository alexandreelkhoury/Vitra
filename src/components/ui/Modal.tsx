import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, onClose, children }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md card-elevated p-6 shadow-2xl z-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#252535] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
