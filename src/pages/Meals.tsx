import { useState } from 'react'
import { Plus, Trash2, Utensils, Flame, Search, BookOpen, Star } from 'lucide-react'
import { useMeals, useAddMeal, useRemoveMeal } from '../hooks/useMeals'
import { useTemplates, useAddTemplate, useRemoveTemplate } from '../hooks/useTemplates'
import {
  getToday,
  getMealsForDate,
  getTotalCalories,
  sumMacros,
  getLast30Days,
} from '../lib/calculations'
import { Modal } from '../components/ui/Modal'
import { FoodSearch } from '../components/FoodSearch'
import { useT, useFormatters } from '../lib/useT'

const QUICK_MEALS = [
  { name: 'Oeufs (2)', calories: 140, protein: 12, carbs: 1, fat: 10 },
  { name: 'Riz 150g', calories: 195, protein: 4, carbs: 43, fat: 0 },
  { name: 'Poulet 150g', calories: 230, protein: 38, carbs: 0, fat: 8 },
  { name: 'Yaourt grec', calories: 100, protein: 10, carbs: 4, fat: 5 },
  { name: 'Shake protéiné', calories: 120, protein: 25, carbs: 3, fat: 1 },
  { name: 'Banane', calories: 89, protein: 1, carbs: 23, fat: 0 },
  { name: 'Post-workout (1.3 scoop protéine + 125ml lait amande + 14g beurre cacahuète + 100g banane)', calories: 340, protein: 38, carbs: 29, fat: 10 },
]

type ModalMode = 'search' | 'manual' | 'templates'

export function Meals() {
  const t = useT()
  const { formatTime, formatDay: fmtDay } = useFormatters()
  const { data: meals = [] } = useMeals()
  const { data: templates = [] } = useTemplates()
  const addMeal = useAddMeal()
  const removeMeal = useRemoveMeal()
  const addTemplate = useAddTemplate()
  const removeTemplate = useRemoveTemplate()

  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState<ModalMode>('manual')
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' })
  const [savedNotice, setSavedNotice] = useState('')

  const today = getToday()
  const todayMeals = getMealsForDate(meals, today).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )
  const todayCalories = getTotalCalories(todayMeals)
  const todayMacros = sumMacros(todayMeals)

  function openModal(mode: ModalMode = 'manual') {
    setModalMode(mode)
    setShowModal(true)
    setForm({ name: '', calories: '', protein: '', carbs: '', fat: '' })
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.calories) return
    addMeal.mutate({
      name: form.name,
      calories: Number(form.calories),
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    })
    setForm({ name: '', calories: '', protein: '', carbs: '', fat: '' })
    setShowModal(false)
  }

  function handleFoodSelect(food: { name: string; calories: number; protein: number; carbs: number; fat: number }) {
    addMeal.mutate({ name: food.name, calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat })
    setShowModal(false)
  }

  function handleSaveTemplate() {
    if (!form.name || !form.calories) return
    addTemplate.mutate({
      name: form.name,
      calories: Number(form.calories),
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    })
    setSavedNotice(t.meals.templateSaved)
    setTimeout(() => setSavedNotice(''), 2000)
  }

  function handleUseTemplate(tpl: typeof templates[0]) {
    addMeal.mutate({ name: tpl.name, calories: tpl.calories, protein: tpl.protein, carbs: tpl.carbs, fat: tpl.fat })
    setShowModal(false)
  }

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-4xl">
      {/* Summary */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="label">{t.meals.title}</p>
          <div className="flex gap-2">
            <button onClick={() => openModal('search')} className="btn-secondary text-xs py-1.5">
              <Search size={13} /> {t.meals.searchFood}
            </button>
            <button onClick={() => openModal('manual')} className="btn-primary text-xs py-1.5">
              <Plus size={13} /> {t.meals.addMeal}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: t.common.calories, value: `${todayCalories} kcal`, color: 'text-orange-400' },
            { label: t.common.protein, value: `${todayMacros.protein.toFixed(0)}g`, color: 'text-blue-400' },
            { label: t.common.carbs, value: `${todayMacros.carbs.toFixed(0)}g`, color: 'text-yellow-400' },
            { label: t.common.fat, value: `${todayMacros.fat.toFixed(0)}g`, color: 'text-emerald-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-[#0f0f18] rounded-lg p-3 border border-[#1e1e2e]">
              <div className={`text-lg md:text-xl font-bold tabular-nums ${color}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick add */}
      <div className="card p-4">
        <p className="label mb-3">{t.meals.quickAdd}</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_MEALS.map((m) => (
            <button
              key={m.name}
              onClick={() => addMeal.mutate(m)}
              className="px-3 py-2 rounded-lg bg-[#1c1c26] border border-[#252535] text-slate-300 text-xs font-medium hover:border-emerald-500/40 hover:text-emerald-400 transition-all cursor-pointer"
            >
              {m.name}
              <span className="ml-1.5 text-slate-600">{m.calories} kcal</span>
            </button>
          ))}
        </div>
      </div>

      {/* Saved templates */}
      {templates.length > 0 && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="label flex items-center gap-2"><Star size={13} /> {t.meals.templates}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {templates.map((tpl) => (
              <div key={tpl.id} className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#1c1c26] border border-[#252535] group">
                <button
                  onClick={() => handleUseTemplate(tpl)}
                  className="text-xs text-slate-300 hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  {tpl.name}
                  <span className="ml-1.5 text-slate-600">{tpl.calories} kcal</span>
                </button>
                <button
                  onClick={() => removeTemplate.mutate(tpl.id)}
                  aria-label={t.common.delete}
                  className="opacity-0 group-hover:opacity-100 text-slate-700 hover:text-red-400 transition-all cursor-pointer ml-1"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's meals */}
      <div className="card p-4">
        <p className="label mb-3">{t.meals.todaysMeals} ({todayMeals.length})</p>
        {todayMeals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Utensils size={20} className="text-slate-600" />
            </div>
            <p className="text-slate-500 text-sm">{t.meals.noMeals}</p>
            <button onClick={() => openModal('manual')} className="btn-secondary text-xs py-1.5">
              <Plus size={12} /> {t.meals.addMeal}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {todayMeals.map((meal) => (
              <div
                key={meal.id}
                className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1a1a24] border border-[#252535]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0">
                    <Utensils size={13} className="text-orange-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{meal.name}</p>
                    <p className="text-xs text-slate-600">
                      {formatTime(meal.timestamp)} · P:{meal.protein}g G:{meal.carbs}g L:{meal.fat}g
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                  <span className="text-sm font-semibold text-orange-400 tabular-nums">
                    {meal.calories} kcal
                  </span>
                  <button
                    onClick={() => removeMeal.mutate(meal.id)}
                    aria-label={t.common.delete}
                    className="text-slate-700 hover:text-red-400 transition-colors cursor-pointer p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History */}
      {meals.length > todayMeals.length && (
        <div className="card p-4">
          <p className="label mb-3">{t.meals.recentHistory}</p>
          <div className="space-y-3">
            {getLast30Days()
              .slice(-7)
              .reverse()
              .filter((d) => d !== today)
              .map((d) => {
                const dayMeals = getMealsForDate(meals, d)
                if (dayMeals.length === 0) return null
                return (
                  <div
                    key={d}
                    className="flex items-center justify-between py-2 border-b border-[#1e1e2e] last:border-0"
                  >
                    <span className="text-sm text-slate-400">{fmtDay(d)}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-600">{dayMeals.length} {t.meals.mealsLabel}</span>
                      <span className="text-sm font-medium text-orange-400">
                        {getTotalCalories(dayMeals).toLocaleString()} kcal
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <Modal
          title={modalMode === 'search' ? t.meals.searchFood : modalMode === 'templates' ? t.meals.templates : t.meals.modalTitle}
          onClose={() => setShowModal(false)}
        >
          {/* Mode tabs */}
          <div className="flex gap-1 p-1 bg-[#0f0f18] rounded-lg mb-4">
            {(['search', 'manual', 'templates'] as ModalMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setModalMode(mode)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  modalMode === mode ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {mode === 'search' ? <><Search size={11} className="inline mr-1" />{t.meals.searchFood}</> :
                 mode === 'manual' ? <><Flame size={11} className="inline mr-1" />{t.meals.manualEntry}</> :
                 <><BookOpen size={11} className="inline mr-1" />{t.meals.templates}</>}
              </button>
            ))}
          </div>

          {modalMode === 'search' && (
            <FoodSearch onSelect={handleFoodSelect} />
          )}

          {modalMode === 'manual' && (
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="label mb-1.5 block">{t.meals.mealName}</label>
                <input
                  className="input"
                  placeholder={t.meals.mealNamePlaceholder}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label mb-1.5 block">{t.meals.caloriesRequired}</label>
                  <input className="input" type="number" placeholder="500" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
                </div>
                <div>
                  <label className="label mb-1.5 block">{t.meals.proteinG}</label>
                  <input className="input" type="number" placeholder="30" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
                </div>
                <div>
                  <label className="label mb-1.5 block">{t.meals.carbsG}</label>
                  <input className="input" type="number" placeholder="50" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
                </div>
                <div>
                  <label className="label mb-1.5 block">{t.meals.fatG}</label>
                  <input className="input" type="number" placeholder="15" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="btn-primary flex-1 justify-center">
                  <Flame size={13} /> {t.common.add}
                </button>
                <button
                  type="button"
                  onClick={handleSaveTemplate}
                  className="btn-secondary text-xs"
                  title={t.meals.saveTemplate}
                >
                  <Star size={13} />
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  {t.common.cancel}
                </button>
              </div>
              {savedNotice && <p className="text-xs text-emerald-400 text-center">{savedNotice}</p>}
            </form>
          )}

          {modalMode === 'templates' && (
            <div>
              {templates.length === 0 ? (
                <p className="text-slate-600 text-sm py-6 text-center">{t.meals.noTemplates}</p>
              ) : (
                <div className="space-y-2">
                  {templates.map((tpl) => (
                    <div key={tpl.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-[#1a1a24] border border-[#252535]">
                      <div>
                        <p className="text-sm font-medium text-slate-200">{tpl.name}</p>
                        <p className="text-xs text-slate-600">P:{tpl.protein}g G:{tpl.carbs}g L:{tpl.fat}g</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-sm font-semibold text-orange-400 tabular-nums">{tpl.calories} kcal</span>
                        <button onClick={() => handleUseTemplate(tpl)} className="btn-primary text-xs py-1 px-2">
                          <Plus size={11} />
                        </button>
                        <button onClick={() => removeTemplate.mutate(tpl.id)} aria-label={t.common.delete} className="text-slate-700 hover:text-red-400 transition-colors cursor-pointer">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
