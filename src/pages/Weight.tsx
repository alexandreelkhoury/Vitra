import { useState } from 'react'
import { Scale, Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import { useWeight, useAddWeight, useRemoveWeight } from '../hooks/useWeight'
import { WeightChart } from '../components/charts/WeightChart'
import { Modal } from '../components/ui/Modal'
import { useT, useFormatters } from '../lib/useT'

export function Weight() {
  const t = useT()
  const { formatDate, formatTime } = useFormatters()
  const { data: weightEntries = [] } = useWeight()
  const addWeight = useAddWeight()
  const removeWeight = useRemoveWeight()
  const [showModal, setShowModal] = useState(false)
  const [value, setValue] = useState('')

  const sorted = [...weightEntries].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  const latest = sorted[0]?.weight
  const previous = sorted[1]?.weight
  const diff = latest && previous ? latest - previous : null

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!value) return
    addWeight.mutate(Number(value))
    setValue('')
    setShowModal(false)
  }

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-4xl">
      <div className="card p-6 flex flex-col items-center gap-3">
        <p className="label">{t.weight.currentWeight}</p>
        <div className="text-4xl md:text-5xl font-bold text-slate-100 tabular-nums">
          {latest ?? '—'}
          {latest && <span className="text-xl md:text-2xl text-slate-500 ml-1">kg</span>}
        </div>
        {diff !== null && (
          <div className={`flex items-center gap-1 text-sm font-medium ${diff > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
            {diff > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {diff > 0 ? '+' : ''}{diff.toFixed(1)} kg {t.weight.vsPrevious}
          </div>
        )}
        <button onClick={() => setShowModal(true)} className="btn-primary mt-2">
          <Plus size={13} /> {t.weight.weighNow}
        </button>
      </div>

      <WeightChart data={weightEntries} />

      <div className="card p-4">
        <p className="label mb-3">{t.weight.history} ({sorted.length})</p>
        {sorted.length === 0 ? (
          <p className="text-slate-600 text-sm py-4 text-center">{t.weight.noEntries}</p>
        ) : (
          <div className="space-y-2">
            {sorted.map((entry, i) => {
              const prev = sorted[i + 1]
              const delta = prev ? entry.weight - prev.weight : null
              return (
                <div key={entry.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1a1a24] border border-[#252535]">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <Scale size={13} className="text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{formatDate(entry.timestamp)}</p>
                      <p className="text-xs text-slate-600">{formatTime(entry.timestamp)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {delta !== null && (
                      <span className={`text-xs font-medium ${delta > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {delta > 0 ? '+' : ''}{delta.toFixed(1)} kg
                      </span>
                    )}
                    <span className="text-base font-bold text-purple-400 tabular-nums">{entry.weight} kg</span>
                    <button onClick={() => removeWeight.mutate(entry.id)} aria-label={t.common.delete} className="text-slate-700 hover:text-red-400 transition-colors cursor-pointer p-1">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={t.weight.modalTitle} onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="label mb-2 block">{t.weight.weightKg}</label>
              <input className="input text-lg text-center font-bold" type="number" step="0.1" placeholder="75.0" value={value} onChange={e => setValue(e.target.value)} autoFocus />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1 justify-center"><Scale size={13} /> {t.common.save}</button>
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t.common.cancel}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
