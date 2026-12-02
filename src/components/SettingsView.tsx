import React, { useState } from 'react'
import {
  Check,
  Database,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Ruler,
  Settings2,
  ShieldCheck,
  Sliders,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  AUTH_STORAGE_KEY,
  hashPassword,
  loadStoredAuth,
} from './AuthGate'
import { AppSettings, PatientProfile, WeightCheckRecord } from '../types'

interface SettingsViewProps {
  settings: AppSettings
  profiles: PatientProfile[]
  history: WeightCheckRecord[]
  totalChecksCount: number
  onUpdateSettings: (partial: Partial<AppSettings>) => void
  onAddProfile: (profile: Omit<PatientProfile, 'id'>) => void
  onUpdateProfile: (profile: PatientProfile) => void
  onDeleteProfile: (id: string) => void
  onSelectProfile: (id: string) => void
  onResetAllData: () => void
}

export default function SettingsView({
  settings,
  profiles,
  history,
  totalChecksCount,
  onUpdateSettings,
  onAddProfile,
  onUpdateProfile,
  onDeleteProfile,
  onSelectProfile,
  onResetAllData,
}: SettingsViewProps) {
  const [newName, setNewName] = useState('')
  const [newAge, setNewAge] = useState('30')
  const [newHeight, setNewHeight] = useState('170')
  const [newTargetWeight, setNewTargetWeight] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [savedToast, setSavedToast] = useState<string | null>(null)

  const [authUsername, setAuthUsername] = useState(
    () => loadStoredAuth()?.username ?? ''
  )
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    const trimmedUser = authUsername.trim()
    if (!trimmedUser) {
      setAuthError('Username cannot be empty.')
      return
    }

    const existing = loadStoredAuth()
    if (existing) {
      if (!currentPassword) {
        setAuthError('Enter your current password to save changes.')
        return
      }
      const currentHash = await hashPassword(currentPassword)
      if (currentHash !== existing.passwordHash) {
        setAuthError('Current password is incorrect.')
        return
      }
    } else if (!newPassword) {
      setAuthError('Please enter a new password.')
      return
    }

    const nextHash = newPassword
      ? await hashPassword(newPassword)
      : existing!.passwordHash

    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ username: trimmedUser, passwordHash: nextHash })
    )
    setCurrentPassword('')
    setNewPassword('')
    triggerToast('Username & password updated')
  }

  const triggerToast = (msg: string) => {
    setSavedToast(msg)
    setTimeout(() => setSavedToast(null), 2400)
  }

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const ageNum = Math.max(10, Math.min(100, Number(newAge) || 30))
    const heightNum = Math.max(120, Math.min(220, Number(newHeight) || 170))
    const targetNum = newTargetWeight ? Number(newTargetWeight) : undefined

    onAddProfile({
      name: newName.trim(),
      age: ageNum,
      heightCm: heightNum,
      targetWeightKg: targetNum && targetNum > 25 ? targetNum : undefined,
    })
    setNewName('')
    setNewTargetWeight('')
    setShowAddForm(false)
    triggerToast('Patient profile saved & activated')
  }

  const activeProfile = profiles.find((p) => p.id === settings.activeProfileId)

  return (
    <div className="relative space-y-3">
      {savedToast && (
        <div className="sticky top-2 z-50 flex items-center justify-center gap-2 rounded-2xl bg-[#083b75] px-3.5 py-2 text-xs font-extrabold text-white shadow-lg">
          <Check className="h-4 w-4 text-emerald-400" />
          {savedToast}
        </div>
      )}

      {/* Section 1: Patient & Family Profiles */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-3.5 shadow-[0_8px_24px_rgba(12,62,118,0.10)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#0a5ba6]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[15px] font-extrabold text-[#0c2749]">
                Patient &amp; Family Profiles
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Save Age, Height &amp; Weight Goal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a5ba6] px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#084885]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Profile
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateProfile}
            className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-sky-200 bg-sky-50/70 p-3"
          >
            <div className="col-span-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Patient Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh / Self"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Default Age (Yrs)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={newAge}
                onChange={(e) => setNewAge(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Height (cm)
              </label>
              <input
                type="number"
                min={120}
                max={220}
                value={newHeight}
                onChange={(e) => setNewHeight(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Goal (kg, opt)
              </label>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 69"
                  value={newTargetWeight}
                  onChange={(e) => setNewTargetWeight(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="mt-3 grid grid-cols-1 gap-2">
          {profiles.map((prof) => {
            const isActive = prof.id === settings.activeProfileId
            return (
              <div
                key={prof.id}
                onClick={() => {
                  onSelectProfile(prof.id)
                  triggerToast(`Switched to ${prof.name}`)
                }}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3 transition ${
                  isActive
                    ? 'border-[#0a5ba6] bg-[#eef7ff] ring-1 ring-[#0a5ba6]'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#0c2749]">
                      {prof.name}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-[#0a5ba6] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                    Age: {prof.age} Y • Height: {prof.heightCm} cm
                    {prof.targetWeightKg ? ` • Goal: ${prof.targetWeightKg} kg` : ''}
                  </div>
                </div>

                {profiles.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Delete ${prof.name}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteProfile(prof.id)
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {/* Quick Target Weight Goal Editor for Active Profile */}
        {activeProfile && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs">
            <span className="font-bold text-indigo-950">
              Personal Target Weight Goal for <strong>{activeProfile.name}</strong> (kg):
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                placeholder="Set kg goal"
                value={activeProfile.targetWeightKg ?? ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined
                  onUpdateProfile({
                    ...activeProfile,
                    targetWeightKg: val,
                  })
                }}
                className="w-24 rounded-xl border border-indigo-200 bg-white px-2.5 py-1 text-xs font-extrabold text-indigo-950 outline-none tabular-nums"
              />
              <span className="font-semibold text-indigo-700">kg</span>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Measurement Units & Doctor Chart Rules */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="mb-3.5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Ruler className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0c2749] sm:text-lg">
              Units &amp; Doctor Chart Calculation
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Configure measurement units and how odd heights (e.g. 175 cm) are calculated
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Unit Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Measurement Unit System
              </div>
              <div className="text-xs text-slate-500">
                Switch calculator, history &amp; digital chart between kg/cm and lbs/ft-in
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ unitSystem: 'metric' })
                  triggerToast('Switched to Metric (kg / cm)')
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  settings.unitSystem === 'metric'
                    ? 'bg-[#0a5ba6] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Metric (kg / cm)
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({ unitSystem: 'imperial' })
                  triggerToast('Switched to Imperial (lbs / ft)')
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  settings.unitSystem === 'imperial'
                    ? 'bg-[#0a5ba6] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Imperial (lbs / in)
              </button>
            </div>
          </div>

          {/* Odd Height Lookup Mode */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Odd-Height Chart Lookup Mode
              </div>
              <div className="text-xs text-slate-500">
                Doctor chart prints even cm rows (156, 158…190). Choose handling for odd cm:
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ oddHeightMode: 'interpolate' })
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  settings.oddHeightMode === 'interpolate'
                    ? 'bg-[#0a5ba6] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Exact Midpoint
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ oddHeightMode: 'nearest' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  settings.oddHeightMode === 'nearest'
                    ? 'bg-[#0a5ba6] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Nearest Chart Row
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Display, Digital Chart & Clinical Insights */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="mb-3.5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Eye className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0c2749] sm:text-lg">
              Digital Chart &amp; Clinical Display Features
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Customize clinic insights, chart wall colors, and header subtitle
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Toggle BMI + Water + Calorie Insights */}
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Show Doctor Health Insights (BMI, Water &amp; Calories)
              </div>
              <div className="text-xs text-slate-500">
                Displays BMI category, daily water intake in liters, and calorie target under Your Result
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showHealthInsights}
              onChange={(e) =>
                onUpdateSettings({ showHealthInsights: e.target.checked })
              }
              className="h-5 w-5 accent-[#0a5ba6]"
            />
          </label>

          {/* Toggle Classic Chart Color Stripes */}
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Classic Doctor Wall-Chart Color Bands
              </div>
              <div className="text-xs text-slate-500">
                Use the traditional multi-color row bands from the physical Doctor Weight Chart
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.chartStyle === 'classic'}
              onChange={(e) =>
                onUpdateSettings({
                  chartStyle: e.target.checked ? 'classic' : 'modern',
                })
              }
              className="h-5 w-5 accent-[#0a5ba6]"
            />
          </label>

          {/* Large Clinic Font in Digital Chart */}
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Large Clinic Font in Digital Chart
              </div>
              <div className="text-xs text-slate-500">
                Increases number size in the Digital Chart table for easy reading
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.largeTextChart}
              onChange={(e) =>
                onUpdateSettings({ largeTextChart: e.target.checked })
              }
              className="h-5 w-5 accent-[#0a5ba6]"
            />
          </label>

          {/* Clinic Subtitle */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <label className="block text-sm font-bold text-[#0c2749]">
              Clinic / App Header Subtitle
            </label>
            <input
              type="text"
              value={settings.clinicTitleSubtitle}
              onChange={(e) =>
                onUpdateSettings({ clinicTitleSubtitle: e.target.value })
              }
              placeholder="Age • Height • Weight Calculator"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-sky-500"
            />
          </div>
        </div>
      </section>

      {/* Section 4: History Counter & Data Backup */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="mb-3.5 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0c2749] sm:text-lg">
              History Tracking &amp; Data Management
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Manage check-count logging ({totalChecksCount} checks recorded)
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Auto-Save Check on Every &ldquo;Calculate&rdquo; Tap
              </div>
              <div className="text-xs text-slate-500">
                Automatically increments check counter and records entry in History
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSaveHistory}
              onChange={(e) =>
                onUpdateSettings({ autoSaveHistory: e.target.checked })
              }
              className="h-5 w-5 accent-[#0a5ba6]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3">
            <div>
              <div className="text-sm font-bold text-[#0c2749]">
                Prevent Accidental Double-Tap Duplicates
              </div>
              <div className="text-xs text-slate-500">
                Skips duplicate log if identical Age, Height &amp; Weight was just checked within 10 seconds
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.preventDuplicateConsecutive}
              onChange={(e) =>
                onUpdateSettings({
                  preventDuplicateConsecutive: e.target.checked,
                })
              }
              className="h-5 w-5 accent-[#0a5ba6]"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100"
              >
                <Sliders className="h-4 w-4" />
                Reset All Settings &amp; Counter
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData()
                    setConfirmReset(false)
                    triggerToast('Reset complete')
                  }}
                  className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-700"
                >
                  Confirm Full Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Change Username & Password */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="mb-3.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#0a5ba6]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#0c2749] sm:text-lg">
                App Login &amp; Password
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Change your unlock username or password
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
          >
            {showPasswords ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        <form onSubmit={handleSaveCredentials} className="space-y-2.5">
          <div>
            <label
              htmlFor="settings-auth-username"
              className="mb-1 block text-xs font-bold text-[#0c2749]"
            >
              Username
            </label>
            <input
              id="settings-auth-username"
              type="text"
              value={authUsername}
              onChange={(e) => setAuthUsername(e.target.value)}
              placeholder="Enter username"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0c2749] outline-none focus:border-[#0a5ba6]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-current-password"
                className="mb-1 block text-xs font-bold text-[#0c2749]"
              >
                Current Password
              </label>
              <input
                id="settings-current-password"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Required to verify"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0c2749] outline-none focus:border-[#0a5ba6]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-new-password"
                className="mb-1 block text-xs font-bold text-[#0c2749]"
              >
                New Password (optional)
              </label>
              <input
                id="settings-new-password"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0c2749] outline-none focus:border-[#0a5ba6]"
              />
            </div>
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#074282] to-[#0f6bc0] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99]"
          >
            <Lock className="h-3.5 w-3.5" />
            Save Login Details
          </button>
        </form>
      </section>
    </div>
  )
}
