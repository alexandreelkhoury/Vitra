import { useState, useEffect, useRef } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { useT } from '../lib/useT'

interface FoodResult {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface Props {
  onSelect: (food: FoodResult & { portion: number }) => void
}

function parseNutriments(n: any): { kcal: number; protein: number; carbs: number; fat: number } | null {
  const kcal = n?.['energy-kcal_100g'] ?? (n?.['energy_100g'] ? n['energy_100g'] / 4.184 : null)
  if (!kcal) return null
  return {
    kcal: Math.round(kcal),
    protein: Math.round(n?.proteins_100g ?? 0),
    carbs:   Math.round(n?.carbohydrates_100g ?? 0),
    fat:     Math.round(n?.fat_100g ?? 0),
  }
}

export function FoodSearch({ onSelect }: Props) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<FoodResult[]>([])
  const [loading, setLoading] = useState(false)
  const [portion, setPortion] = useState(100)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    if (query.trim().length < 2) { setResults([]); return }

    timer.current = setTimeout(async () => {
      setLoading(true)
      try {
        const url = `https://world.openfoodfacts.org/cgi/search.pl?action=process&search_terms=${encodeURIComponent(query)}&json=1&fields=product_name,nutriments&page_size=8`
        const res = await fetch(url)
        const data = await res.json()
        const parsed: FoodResult[] = (data.products ?? [])
          .map((p: any) => {
            const n = parseNutriments(p.nutriments)
            if (!n || !p.product_name) return null
            return { name: p.product_name, calories: n.kcal, protein: n.protein, carbs: n.carbs, fat: n.fat }
          })
          .filter(Boolean)
        setResults(parsed)
      } catch { setResults([]) }
      finally { setLoading(false) }
    }, 400)

    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [query])

  function handleSelect(food: FoodResult) {
    const ratio = portion / 100
    onSelect({
      name: `${food.name} (${portion}g)`,
      calories: Math.round(food.calories * ratio),
      protein:  Math.round(food.protein  * ratio),
      carbs:    Math.round(food.carbs    * ratio),
      fat:      Math.round(food.fat      * ratio),
      portion,
    })
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          className="input pl-8"
          placeholder={t.meals.searchPlaceholder}
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
        {loading && <Loader2 size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 animate-spin" />}
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-slate-500 shrink-0">{t.meals.portionG}</label>
        <input
          className="input w-20 text-center text-sm"
          type="number"
          min="1"
          max="2000"
          value={portion}
          onChange={e => setPortion(Number(e.target.value) || 100)}
        />
        <span className="text-xs text-slate-600">g</span>
      </div>

      {results.length > 0 && (
        <div className="max-h-56 overflow-y-auto space-y-1 border border-[#252535] rounded-lg">
          {results.map((food, i) => {
            const ratio = portion / 100
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(food)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-[#1a1a26] transition-colors cursor-pointer border-b border-[#1e1e2e] last:border-0"
              >
                <span className="text-sm text-slate-200 truncate mr-2">{food.name}</span>
                <span className="text-xs text-orange-400 tabular-nums shrink-0">
                  {Math.round(food.calories * ratio)} kcal · P{Math.round(food.protein * ratio)}g
                </span>
              </button>
            )
          })}
        </div>
      )}

      {query.length >= 2 && !loading && results.length === 0 && (
        <p className="text-slate-600 text-xs text-center py-2">{t.meals.noResults}</p>
      )}
    </div>
  )
}
