import {
  Flame,
  TrendingDown,
  Cigarette,
  Timer,
  Scale,
  Pill,
  Utensils,
  Droplets,
  Zap,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import { useMeals } from '../hooks/useMeals'
import { useCigarettes, useAddCigarette } from '../hooks/useCigarettes'
import { useWeight } from '../hooks/useWeight'
import { useSupplements } from '../hooks/useSupplements'
import { useWater } from '../hooks/useWater'
import { useGoals } from '../hooks/useGoals'
import { useProfile } from '../hooks/useProfile'
import {
  calculateMaintenance,
  calculateDeficit,
  projectedWeightLoss,
  getToday,
  getMealsForDate,
  getTotalCalories,
  sumMacros,
  getCurrentFastDuration,
  getLatestWeight,
  groupByDay,
  getLast30Days,
  formatDay,
} from '../lib/calculations'
import { StatCard } from '../components/ui/StatCard'
import { CaloriesChart } from '../components/charts/CaloriesChart'
import { WeightChart } from '../components/charts/WeightChart'
import { CigarettesChart } from '../components/charts/CigarettesChart'
import { FastingChart } from '../components/charts/FastingChart'
import { useT } from '../lib/useT'

function computeStreak(meals: { timestamp: string }[], cigaretteLogs: { timestamp: string }[]): number {
  const days = getLast30Days()
  let streak = 0
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i]
    const hasMeal = meals.some(m => m.timestamp.startsWith(d))
    const hasCig = cigaretteLogs.some(c => c.timestamp.startsWith(d))
    if (hasMeal || hasCig) streak++
    else break
  }
  return streak
}

export function Dashboard() {
  const { setActiveTab } = useStore()
  const t = useT()

  const { data: meals = [] } = useMeals()
  const { data: cigaretteLogs = [] } = useCigarettes()
  const { data: weightEntries = [] } = useWeight()
  const { data: supplementLogs = [] } = useSupplements()
  const { data: waterLogs = [] } = useWater()
  const { data: goals } = useGoals()
  const { data: profile } = useProfile()

  const today = getToday()
  const todayMeals = getMealsForDate(meals, today)
  const todayMacros = sumMacros(todayMeals)
  const maintenance = profile ? calculateMaintenance(profile) : goals?.calories ?? 0
  const deficit = calculateDeficit(todayMacros.calories, maintenance)
  const projections = projectedWeightLoss(deficit)

  const currentFast = getCurrentFastDuration(meals)
  const latestWeight = getLatestWeight(weightEntries)

  const todaySupps = supplementLogs.filter((s) => s.timestamp.startsWith(today))
  const uniqueSuppsToday = [...new Set(todaySupps.map((s) => s.name))]

  const todayWater = waterLogs.filter(w => w.timestamp.startsWith(today)).length
  const waterGoal = goals?.water ?? 8

  const caloriePct = maintenance > 0 ? Math.min((todayMacros.calories / maintenance) * 100, 100) : 0

  const streak = computeStreak(meals, cigaretteLogs)

  const days = getLast30Days()
  const mealsByDay = groupByDay(meals)
  const cigsByDay = groupByDay(cigaretteLogs)

  const caloriesData = days.map((d) => ({
    date: formatDay(d),
    calories: getTotalCalories(mealsByDay[d] || []),
    maintenance,
  }))

  const cigsData = days.map((d) => ({
    date: formatDay(d),
    cigarettes: (cigsByDay[d] || []).length,
  }))

  const addCigarette = useAddCigarette()

  // Macro goals
  const calorieGoal = goals?.calories ?? maintenance
  const proteinGoal = goals?.protein ?? 0
  const carbsGoal = goals?.carbs ?? 0
  const fatGoal = goals?.fat ?? 0

  return (
    <div className="flex flex-col gap-4 md:gap-5 max-w-7xl">
      {/* Quick Actions */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-none">
        <button
          onClick={() => addCigarette.mutate()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <Cigarette size={14} />
          {t.dashboard.addCigarette}
        </button>
        <button
          onClick={() => setActiveTab('meals')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <Utensils size={14} />
          {t.dashboard.addMeal}
        </button>
        <button
          onClick={() => setActiveTab('supplements')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-400 text-sm font-medium hover:bg-purple-500/20 transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <Pill size={14} />
          {t.dashboard.addSupplement}
        </button>
        <button
          onClick={() => setActiveTab('weight')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-400 text-sm font-medium hover:bg-blue-500/20 transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <Scale size={14} />
          {t.dashboard.addWeight}
        </button>
      </div>

      {/* Calorie + Macro progress */}
      {calorieGoal > 0 && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="label">{t.dashboard.calorieProgress}</span>
            <span className="text-xs font-semibold tabular-nums">
              <span className={todayMacros.calories > calorieGoal ? 'text-red-400' : 'text-orange-400'}>
                {todayMacros.calories.toLocaleString()}
              </span>
              <span className="text-slate-600"> / {calorieGoal.toLocaleString()} kcal</span>
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#1e1e2e] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                todayMacros.calories > calorieGoal
                  ? 'bg-red-500/80'
                  : caloriePct >= 100
                  ? 'bg-emerald-500/80'
                  : caloriePct > 80
                  ? 'bg-orange-500/80'
                  : 'bg-indigo-500/80'
              }`}
              style={{ width: `${caloriePct}%` }}
            />
          </div>

          {/* Macro breakdown bars */}
          {(proteinGoal > 0 || carbsGoal > 0 || fatGoal > 0) && (
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] text-slate-600 mb-2">{t.dashboard.macroProgress}</p>
              {proteinGoal > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 w-14 shrink-0">{t.common.protein}</span>
                  <div className="flex-1 h-1 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <div className="h-full bg-blue-400/70 rounded-full" style={{ width: `${Math.min((todayMacros.protein / proteinGoal) * 100, 100)}%` }} />
                  </div>
                  <span className="text-[10px] tabular-nums text-slate-500 w-16 text-right">{todayMacros.protein.toFixed(0)}/{proteinGoal}g</span>
                </div>
              )}
              {carbsGoal > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 w-14 shrink-0">{t.common.carbs}</span>
                  <div className="flex-1 h-1 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400/70 rounded-full" style={{ width: `${Math.min((todayMacros.carbs / carbsGoal) * 100, 100)}%` }} />
                  </div>
                  <span className="text-[10px] tabular-nums text-slate-500 w-16 text-right">{todayMacros.carbs.toFixed(0)}/{carbsGoal}g</span>
                </div>
              )}
              {fatGoal > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 w-14 shrink-0">{t.common.fat}</span>
                  <div className="flex-1 h-1 bg-[#1e1e2e] rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400/70 rounded-full" style={{ width: `${Math.min((todayMacros.fat / fatGoal) * 100, 100)}%` }} />
                  </div>
                  <span className="text-[10px] tabular-nums text-slate-500 w-16 text-right">{todayMacros.fat.toFixed(0)}/{fatGoal}g</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Stats row 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label={t.dashboard.caloriesToday}
          value={todayMacros.calories.toLocaleString()}
          sub={`/${calorieGoal > 0 ? calorieGoal.toLocaleString() : '—'} ${t.dashboard.maintenance}`}
          icon={Flame}
          color="orange"
        />
        <StatCard
          label={t.dashboard.caloricDeficit}
          value={
            deficit > 0
              ? `−${deficit.toLocaleString()}`
              : `+${Math.abs(deficit).toLocaleString()}`
          }
          sub={deficit > 0 ? t.dashboard.inDeficit : t.dashboard.inSurplus}
          icon={TrendingDown}
          color={deficit > 0 ? 'green' : 'red'}
          trend={deficit > 0 ? 'up' : 'down'}
        />
        <StatCard
          label={t.dashboard.currentFast}
          value={currentFast ? `${currentFast.toFixed(1)}h` : '—'}
          sub={
            currentFast
              ? currentFast >= 16
                ? t.dashboard.reached168
                : `${(16 - currentFast).toFixed(1)}${t.dashboard.hoursFor168}`
              : t.dashboard.noMealLogged
          }
          icon={Timer}
          color="blue"
        />
        <StatCard
          label={t.dashboard.currentWeight}
          value={latestWeight ? `${latestWeight} kg` : '—'}
          sub={t.dashboard.lastMeasure}
          icon={Scale}
          color="purple"
        />
      </div>

      {/* Stats row 2: streak + water + meals + supplements */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label={t.dashboard.streak}
          value={streak > 0 ? `${streak} ${t.dashboard.streakDays}` : '—'}
          sub={streak > 0 ? `🔥 ${streak}d` : t.dashboard.noStreak}
          icon={Zap}
          color="yellow"
        />
        <StatCard
          label={t.dashboard.waterToday}
          value={`${todayWater}/${waterGoal}`}
          sub={`${t.dashboard.waterGlasses}`}
          icon={Droplets}
          color="blue"
        />
        <StatCard
          label={t.dashboard.mealsToday}
          value={todayMeals.length}
          sub={
            todayMeals.length > 0
              ? `${t.dashboard.last}: ${todayMeals[todayMeals.length - 1]?.name}`
              : t.dashboard.noMeal
          }
          icon={Utensils}
          color="yellow"
        />
        <StatCard
          label={t.dashboard.supplements}
          value={uniqueSuppsToday.length}
          sub={uniqueSuppsToday.slice(0, 2).join(', ') || t.dashboard.noneTaken}
          icon={Pill}
          color="indigo"
        />
      </div>

      {/* Projections */}
      {deficit > 0 && (
        <div className="card p-4">
          <p className="label mb-3">{t.dashboard.weightLossProjections}</p>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <div>
              <div className="text-base md:text-lg font-bold text-emerald-400 tabular-nums">
                {projections.daily.toFixed(3)} kg
              </div>
              <div className="text-xs text-slate-500">{t.dashboard.perDay}</div>
            </div>
            <div>
              <div className="text-base md:text-lg font-bold text-emerald-400 tabular-nums">
                {projections.weekly.toFixed(2)} kg
              </div>
              <div className="text-xs text-slate-500">{t.dashboard.perWeek}</div>
            </div>
            <div>
              <div className="text-base md:text-lg font-bold text-emerald-400 tabular-nums">
                {projections.monthly.toFixed(2)} kg
              </div>
              <div className="text-xs text-slate-500">{t.dashboard.perMonth}</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CaloriesChart data={caloriesData} />
        <WeightChart data={weightEntries} />
        <CigarettesChart data={cigsData} />
        <FastingChart meals={meals} />
      </div>
    </div>
  )
}
