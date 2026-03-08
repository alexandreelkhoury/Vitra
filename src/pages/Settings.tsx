import { useState, useEffect } from 'react'
import { Save, Calculator, Target } from 'lucide-react'
import { useProfile, useUpdateProfile } from '../hooks/useProfile'
import { useGoals, useUpdateGoals } from '../hooks/useGoals'
import { calculateMaintenance, projectedWeightLoss } from '../lib/calculations'
import type { ActivityLevel } from '../types'
import { useT } from '../lib/useT'

export function Settings() {
  const t = useT()
  const { data: profile } = useProfile()
  const { data: goals } = useGoals()
  const updateProfile = useUpdateProfile()
  const updateGoals = useUpdateGoals()

  const [profileForm, setProfileForm] = useState({
    gender: 'male' as 'male' | 'female',
    age: 30,
    height: 175,
    weight: 75,
    activityLevel: 'moderate' as ActivityLevel,
  })

  const [goalsForm, setGoalsForm] = useState({
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    steps: '',
    water: '',
  })

  const [savedProfile, setSavedProfile] = useState(false)
  const [savedGoals, setSavedGoals] = useState(false)

  useEffect(() => {
    if (profile) {
      setProfileForm({
        gender: profile.gender,
        age: profile.age,
        height: profile.height,
        weight: profile.weight,
        activityLevel: profile.activityLevel,
      })
    }
  }, [profile])

  useEffect(() => {
    if (goals) {
      setGoalsForm({
        calories: String(goals.calories || ''),
        protein: String(goals.protein || ''),
        carbs: String(goals.carbs || ''),
        fat: String(goals.fat || ''),
        steps: String(goals.steps || ''),
        water: String(goals.water || ''),
      })
    }
  }, [goals])

  const maintenance = calculateMaintenance(profileForm)
  const deficit500 = projectedWeightLoss(500)

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    updateProfile.mutate(profileForm)
    setSavedProfile(true)
    setTimeout(() => setSavedProfile(false), 2000)
  }

  function handleSaveGoals(e: React.FormEvent) {
    e.preventDefault()
    updateGoals.mutate({
      calories: Number(goalsForm.calories) || 0,
      protein: Number(goalsForm.protein) || 0,
      carbs: Number(goalsForm.carbs) || 0,
      fat: Number(goalsForm.fat) || 0,
      steps: Number(goalsForm.steps) || 0,
      water: Number(goalsForm.water) || 0,
    })
    setSavedGoals(true)
    setTimeout(() => setSavedGoals(false), 2000)
  }

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      {/* Profile form */}
      <div className="card p-5">
        <p className="label mb-5">{t.settings.title}</p>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label mb-1.5 block">{t.settings.gender}</label>
              <select
                className="input"
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value as 'male' | 'female' })}
              >
                <option value="male">{t.settings.male}</option>
                <option value="female">{t.settings.female}</option>
              </select>
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.age}</label>
              <input
                className="input"
                type="number"
                value={profileForm.age}
                onChange={(e) => setProfileForm({ ...profileForm, age: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.height}</label>
              <input
                className="input"
                type="number"
                value={profileForm.height}
                onChange={(e) => setProfileForm({ ...profileForm, height: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.weight}</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={profileForm.weight}
                onChange={(e) => setProfileForm({ ...profileForm, weight: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="label mb-1.5 block">{t.settings.activityLevel}</label>
            <select
              className="input"
              value={profileForm.activityLevel}
              onChange={(e) => setProfileForm({ ...profileForm, activityLevel: e.target.value as ActivityLevel })}
            >
              {(Object.entries(t.settings.activityLabels) as [ActivityLevel, string][]).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className={`btn-primary w-full justify-center ${savedProfile ? 'bg-emerald-500 hover:bg-emerald-400' : ''}`}
          >
            <Save size={13} />
            {savedProfile ? t.common.saved : t.common.save}
          </button>
        </form>
      </div>

      {/* Daily goals */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target size={14} className="text-indigo-400" />
          <p className="label">{t.settings.goalsTitle}</p>
        </div>
        <form onSubmit={handleSaveGoals} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label mb-1.5 block">{t.settings.calorieGoal}</label>
              <input
                className="input"
                type="number"
                placeholder={String(maintenance)}
                value={goalsForm.calories}
                onChange={(e) => setGoalsForm({ ...goalsForm, calories: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.proteinGoal}</label>
              <input
                className="input"
                type="number"
                placeholder="150"
                value={goalsForm.protein}
                onChange={(e) => setGoalsForm({ ...goalsForm, protein: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.carbsGoal}</label>
              <input
                className="input"
                type="number"
                placeholder="200"
                value={goalsForm.carbs}
                onChange={(e) => setGoalsForm({ ...goalsForm, carbs: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.fatGoal}</label>
              <input
                className="input"
                type="number"
                placeholder="70"
                value={goalsForm.fat}
                onChange={(e) => setGoalsForm({ ...goalsForm, fat: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.stepsGoalLabel}</label>
              <input
                className="input"
                type="number"
                placeholder="10000"
                value={goalsForm.steps}
                onChange={(e) => setGoalsForm({ ...goalsForm, steps: e.target.value })}
              />
            </div>
            <div>
              <label className="label mb-1.5 block">{t.settings.waterGoalLabel}</label>
              <input
                className="input"
                type="number"
                placeholder="8"
                value={goalsForm.water}
                onChange={(e) => setGoalsForm({ ...goalsForm, water: e.target.value })}
              />
            </div>
          </div>
          <button
            type="submit"
            className={`btn-primary w-full justify-center ${savedGoals ? 'bg-emerald-500 hover:bg-emerald-400' : ''}`}
          >
            <Target size={13} />
            {savedGoals ? t.common.saved : t.common.save}
          </button>
        </form>
      </div>

      {/* Calculated maintenance */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calculator size={14} className="text-indigo-400" />
          <p className="label">{t.settings.calculations}</p>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-[#1e1e2e]">
            <span className="text-sm text-slate-400">{t.settings.tdee}</span>
            <span className="text-lg font-bold text-orange-400 tabular-nums">{maintenance.toLocaleString()} kcal</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[#1e1e2e]">
            <span className="text-sm text-slate-400">{t.settings.lightDeficit}</span>
            <span className="text-sm font-medium text-slate-300">{(maintenance - 500).toLocaleString()} {t.settings.kcalPerDay}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[#1e1e2e]">
            <span className="text-sm text-slate-400">{t.settings.lossWithDeficit}</span>
            <span className="text-sm font-medium text-emerald-400">{deficit500.weekly.toFixed(2)} kg{t.settings.perWeek}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-slate-400">{t.settings.monthlyLoss}</span>
            <span className="text-sm font-medium text-emerald-400">{deficit500.monthly.toFixed(2)} kg{t.settings.perMonth}</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="card p-4">
        <p className="label mb-2">{t.settings.reminder}</p>
        <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-line">
          {t.settings.reminderText}
        </p>
      </div>
    </div>
  )
}
