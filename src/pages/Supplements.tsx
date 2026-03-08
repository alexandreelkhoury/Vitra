import { useState } from 'react'
import { Pill, Plus, Trash2, Check } from 'lucide-react'
import { useSupplements, useAddSupplement, useRemoveSupplement } from '../hooks/useSupplements'
import { getToday, formatDay, groupByDay, getLast30Days } from '../lib/calculations'
import { useFormatters } from '../lib/useT'
import { SUPPLEMENTS } from '../types'
import { Modal } from '../components/ui/Modal'
import { useT } from '../lib/useT'

export function Supplements() {
  const t = useT()
  const { formatTime } = useFormatters()
  const { data: supplementLogs = [] } = useSupplements()
  const addSupplement = useAddSupplement()
  const removeSupplement = useRemoveSupplement()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', dosage: '', unit: 'mg' })

  const today = getToday()
  const todayLogs = supplementLogs
    .filter(s => s.timestamp.startsWith(today))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const takenToday = new Set(todayLogs.map(s => s.name))

  function handleQuick(supp: typeof SUPPLEMENTS[number]) {
    addSupplement.mutate({ name: supp.name, dosage: supp.defaultDosage, unit: supp.unit })
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.dosage) return
    addSupplement.mutate({ name: form.name, dosage: Number(form.dosage), unit: form.unit })
    setForm({ name: '', dosage: '', unit: 'mg' })
    setShowModal(false)
  }

  const byDay = groupByDay(supplementLogs)
  const historyDays = getLast30Days().slice(-7).reverse().filter(d => d !== today && byDay[d])

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="label">{t.supplements.quickTake}</p>
          <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-1.5">
            <Plus size={13} /> {t.supplements.custom}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SUPPLEMENTS.map(supp => {
            const taken = takenToday.has(supp.name)
            return (
              <button key={supp.name} onClick={() => handleQuick(supp)}
                className={`relative flex flex-col items-start gap-1 px-3 py-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${taken ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-[#1c1c26] border-[#252535] text-slate-300 hover:border-indigo-500/40 hover:text-indigo-300'}`}
              >
                {taken && <div className="absolute top-2 right-2"><Check size={11} className="text-emerald-400" /></div>}
                <Pill size={14} className={taken ? 'text-emerald-400' : 'text-slate-600'} />
                <span className="text-xs font-semibold">{supp.name}</span>
                <span className="text-[10px] text-slate-600">{supp.defaultDosage} {supp.unit}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card p-4">
        <p className="label mb-3">{t.supplements.todaysLogs} ({todayLogs.length})</p>
        {todayLogs.length === 0 ? (
          <p className="text-slate-600 text-sm py-4 text-center">{t.supplements.noneToday}</p>
        ) : (
          <div className="space-y-2">
            {todayLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1a1a24] border border-[#252535]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Pill size={13} className="text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{log.name}</p>
                    <p className="text-xs text-slate-600">{formatTime(log.timestamp)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-indigo-400 tabular-nums">{log.dosage} {log.unit}</span>
                  <button onClick={() => removeSupplement.mutate(log.id)} aria-label={t.common.delete} className="text-slate-700 hover:text-red-400 transition-colors cursor-pointer">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {historyDays.length > 0 && (
        <div className="card p-4">
          <p className="label mb-3">{t.common.history}</p>
          <div className="space-y-3">
            {historyDays.map(d => {
              const unique = [...new Set(byDay[d].map(l => l.name))]
              return (
                <div key={d} className="flex items-center justify-between py-2 border-b border-[#1e1e2e] last:border-0">
                  <span className="text-sm text-slate-400">{formatDay(d)}</span>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {unique.map(name => (
                      <span key={name} className="badge bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{name}</span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {showModal && (
        <Modal title={t.supplements.modalTitle} onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className="label mb-1.5 block">{t.supplements.name}</label>
              <input className="input" placeholder={t.supplements.namePlaceholder} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label mb-1.5 block">{t.supplements.dosage}</label>
                <input className="input" type="number" placeholder="500" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div>
                <label className="label mb-1.5 block">{t.supplements.unit}</label>
                <select className="input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  <option value="mg">mg</option>
                  <option value="g">g</option>
                  <option value="IU">IU</option>
                  <option value="mcg">mcg</option>
                  <option value="ml">ml</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn-primary flex-1 justify-center"><Pill size={13} /> {t.common.add}</button>
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">{t.common.cancel}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
