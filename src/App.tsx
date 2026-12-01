import React, { useEffect, useMemo, useState } from 'react'
import { BarChart3, Clock, Home, Settings, Signal, Wifi } from 'lucide-react'
import CalculatorHome from './components/CalculatorHome'
import DigitalChartView from './components/DigitalChartView'
import Header from './components/Header'
import HistoryView from './components/HistoryView'
import SettingsView from './components/SettingsView'
import { calculateDoctorWeight } from './data/doctorWeightChart'
import {
  ActiveTab,
  AppSettings,
  PatientProfile,
  WeightCheckRecord,
} from './types'

const STORAGE_KEYS = {
  SETTINGS: 'dwc_settings_v1',
  PROFILES: 'dwc_profiles_v1',
  HISTORY: 'dwc_history_v1',
  TOTAL_CHECKS: 'dwc_total_checks_v1',
}

const DEFAULT_PROFILES: PatientProfile[] = [
  {
    id: 'profile-self',
    name: 'Self (Default)',
    age: 33,
    heightCm: 176,
    targetWeightKg: 70,
  },
  {
    id: 'profile-guest',
    name: 'Clinic Patient',
    age: 28,
    heightCm: 170,
  },
]

const DEFAULT_SETTINGS: AppSettings = {
  unitSystem: 'metric',
  oddHeightMode: 'interpolate',
  chartStyle: 'classic',
  largeTextChart: false,
  autoSaveHistory: true,
  preventDuplicateConsecutive: true,
  showHealthInsights: true,
  clinicTitleSubtitle: 'Age • Height • Weight Calculator',
  activeProfileId: 'profile-self',
}

const INITIAL_SAMPLE_HISTORY: WeightCheckRecord[] = [
  {
    id: 'seed-3',
    checkNumber: 3,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    profileName: 'Self (Default)',
    age: 33,
    heightCm: 176,
    weightKg: 78,
    idealKg: 69,
    plus10Kg: 75.9,
    bmi: 25.2,
    status: 'Overweight',
  },
  {
    id: 'seed-2',
    checkNumber: 2,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    profileName: 'Self (Default)',
    age: 33,
    heightCm: 176,
    weightKg: 74.5,
    idealKg: 69,
    plus10Kg: 75.9,
    bmi: 24.1,
    status: 'Ideal Range',
  },
  {
    id: 'seed-1',
    checkNumber: 1,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    profileName: 'Self (Default)',
    age: 33,
    heightCm: 176,
    weightKg: 79.5,
    idealKg: 69,
    plus10Kg: 75.9,
    bmi: 25.7,
    status: 'Overweight',
  },
]

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home')
  const [activeSubFocus, setActiveSubFocus] = useState<
    'calculator' | 'bmi' | 'status'
  >('calculator')

  const [settings, setSettings] = useState<AppSettings>(() =>
    loadJson(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  )
  const [profiles, setProfiles] = useState<PatientProfile[]>(() =>
    loadJson(STORAGE_KEYS.PROFILES, DEFAULT_PROFILES)
  )
  const [history, setHistory] = useState<WeightCheckRecord[]>(() =>
    loadJson(STORAGE_KEYS.HISTORY, INITIAL_SAMPLE_HISTORY)
  )
  const [totalChecksCount, setTotalChecksCount] = useState<number>(() =>
    loadJson(STORAGE_KEYS.TOTAL_CHECKS, INITIAL_SAMPLE_HISTORY.length)
  )

  const [age, setAge] = useState<number>(33)
  const [heightCm, setHeightCm] = useState<number>(176)
  const [weightKg, setWeightKg] = useState<number>(78)
  const [lastSavedBanner, setLastSavedBanner] = useState<string | null>(null)
  const [clockTime, setClockTime] = useState<string>(() => {
    const now = new Date()
    return now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      setClockTime(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      )
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles))
  }, [profiles])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history))
  }, [history])

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.TOTAL_CHECKS,
      JSON.stringify(totalChecksCount)
    )
  }, [totalChecksCount])

  const result = useMemo(
    () =>
      calculateDoctorWeight(age, heightCm, weightKg, settings.oddHeightMode),
    [age, heightCm, weightKg, settings.oddHeightMode]
  )

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  const handleSelectProfile = (profileId: string) => {
    const found = profiles.find((p) => p.id === profileId)
    setSettings((prev) => ({ ...prev, activeProfileId: profileId }))
    if (found) {
      setAge(found.age)
      setHeightCm(found.heightCm)
    }
  }

  const handleCalculateAndRecord = () => {
    const activeProfile = profiles.find(
      (p) => p.id === settings.activeProfileId
    )
    const profileName = activeProfile?.name || 'Self'

    if (!settings.autoSaveHistory) {
      setLastSavedBanner('Result updated (Auto-save is off in Settings)')
      setTimeout(() => setLastSavedBanner(null), 2600)
      return
    }

    // Optional duplicate guard within 10 seconds
    if (settings.preventDuplicateConsecutive && history.length > 0) {
      const latest = history[0]
      const elapsedMs = Date.now() - new Date(latest.timestamp).getTime()
      if (
        elapsedMs < 10000 &&
        latest.age === age &&
        latest.heightCm === heightCm &&
        latest.weightKg === weightKg
      ) {
        setLastSavedBanner(
          `Already recorded as Check #${latest.checkNumber} (Total Checked: ${totalChecksCount})`
        )
        setTimeout(() => setLastSavedBanner(null), 2600)
        return
      }
    }

    const nextCheckNum = totalChecksCount + 1
    const newRecord: WeightCheckRecord = {
      id: `chk-${Date.now()}`,
      checkNumber: nextCheckNum,
      timestamp: new Date().toISOString(),
      profileName,
      age,
      heightCm,
      weightKg,
      idealKg: result.idealWeightKg,
      plus10Kg: result.plus10WeightKg,
      bmi: result.bmi,
      status: result.status,
    }

    setTotalChecksCount(nextCheckNum)
    setHistory((prev) => [newRecord, ...prev])
    setLastSavedBanner(
      `Check #${nextCheckNum} recorded! Total Checked: ${nextCheckNum} times`
    )
    setTimeout(() => setLastSavedBanner(null), 3200)
  }

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id))
  }

  const handleClearHistory = () => {
    setHistory([])
    setTotalChecksCount(0)
  }

  const handleLoadRecordIntoCalculator = (record: WeightCheckRecord) => {
    setAge(record.age)
    setHeightCm(record.heightCm)
    setWeightKg(record.weightKg)
    setActiveTab('home')
  }

  const handleApplyCellToCalculator = (ageMid: number, cellHeightCm: number) => {
    setAge(ageMid)
    setHeightCm(cellHeightCm)
    setActiveTab('home')
    setActiveSubFocus('calculator')
  }

  const handleAddProfile = (profileData: Omit<PatientProfile, 'id'>) => {
    const id = `prof-${Date.now()}`
    const created: PatientProfile = { id, ...profileData }
    setProfiles((prev) => [...prev, created])
    setSettings((prev) => ({ ...prev, activeProfileId: id }))
    setAge(created.age)
    setHeightCm(created.heightCm)
  }

  const handleUpdateProfile = (updated: PatientProfile) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    )
  }

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const remaining = prev.filter((p) => p.id !== id)
      if (settings.activeProfileId === id && remaining.length > 0) {
        setSettings((s) => ({ ...s, activeProfileId: remaining[0].id }))
      }
      return remaining
    })
  }

  const handleResetAllData = () => {
    setSettings(DEFAULT_SETTINGS)
    setProfiles(DEFAULT_PROFILES)
    setHistory([])
    setTotalChecksCount(0)
    setAge(33)
    setHeightCm(176)
    setWeightKg(73)
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center sm:px-4 sm:py-5">
      {/* Dedicated Mobile Phone Frame */}
      <div className="relative flex h-dvh w-full max-w-[420px] flex-col overflow-hidden bg-gradient-to-b from-[#dcebfb] via-[#eaf3fc] to-[#dfeefb] sm:h-[868px] sm:max-h-[94dvh] sm:rounded-[44px] sm:border-[10px] sm:border-[#111c2d] sm:shadow-[0_28px_80px_rgba(0,0,0,0.55),0_0_0_2px_rgba(255,255,255,0.14)]">
        {/* Top Phone Speaker Pill (visible on framed view) */}
        <div className="pointer-events-none absolute left-1/2 top-2 z-50 hidden h-4 w-24 -translate-x-1/2 rounded-full bg-[#0b1320]/85 sm:block" />

        {/* Mobile Status Bar matching reference screenshot */}
        <div className="z-30 flex shrink-0 items-center justify-between bg-[#05356c] px-5 pb-1 pt-2.5 text-[11px] font-bold text-white">
          <span className="tabular-nums tracking-tight">{clockTime}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="h-3.5 w-3.5" />
            <Wifi className="h-3.5 w-3.5" />
            <span className="rounded-[4px] bg-white px-1 py-[0.5px] text-[9px] font-extrabold leading-tight text-[#05356c]">
              100
            </span>
          </div>
        </div>

        {/* Scrollable Phone Screen Content */}
        <div className="phone-scroll relative flex-1 overflow-x-hidden overflow-y-auto pb-4">
          <Header
            activeTab={activeTab}
            activeSubFocus={activeSubFocus}
            totalChecksCount={totalChecksCount}
            subtitle={settings.clinicTitleSubtitle}
            onSelectTab={setActiveTab}
            onSelectSubFocus={setActiveSubFocus}
          />

          <main className="px-3 pt-3">
            {activeTab === 'home' && (
              <CalculatorHome
                age={age}
                heightCm={heightCm}
                weightKg={weightKg}
                result={result}
                history={history}
                totalChecksCount={totalChecksCount}
                settings={settings}
                profiles={profiles}
                activeSubFocus={activeSubFocus}
                lastSavedBanner={lastSavedBanner}
                onChangeInputs={(nextAge, nextH, nextW) => {
                  setAge(nextAge)
                  setHeightCm(nextH)
                  setWeightKg(nextW)
                }}
                onCalculateAndRecord={handleCalculateAndRecord}
                onSelectProfile={handleSelectProfile}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                history={history}
                totalChecksCount={totalChecksCount}
                settings={settings}
                onDeleteRecord={handleDeleteRecord}
                onClearHistory={handleClearHistory}
                onLoadRecordIntoCalculator={handleLoadRecordIntoCalculator}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'chart' && (
              <DigitalChartView
                result={result}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onApplyCellToCalculator={handleApplyCellToCalculator}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                profiles={profiles}
                history={history}
                totalChecksCount={totalChecksCount}
                onUpdateSettings={handleUpdateSettings}
                onAddProfile={handleAddProfile}
                onUpdateProfile={handleUpdateProfile}
                onDeleteProfile={handleDeleteProfile}
                onSelectProfile={handleSelectProfile}
                onResetAllData={handleResetAllData}
              />
            )}
          </main>
        </div>

        {/* Pinned Phone Bottom Tab Bar */}
        <nav
          aria-label="Primary Bottom Navigation"
          className="z-30 shrink-0 border-t border-sky-200/90 bg-white/98 px-2.5 pb-2 pt-1.5 shadow-[0_-6px_20px_rgba(12,62,118,0.10)]"
        >
          <div className="grid grid-cols-4 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center justify-center rounded-full py-1.5 transition ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-md'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              <Home className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">Home</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`relative flex flex-col items-center justify-center rounded-full py-1.5 transition ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-md'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              <div className="relative">
                <Clock className="h-4 w-4" />
                <span
                  className={`absolute -right-3.5 -top-1.5 rounded-full px-1 text-[8px] font-extrabold tabular-nums ${
                    activeTab === 'history'
                      ? 'bg-amber-300 text-slate-900'
                      : 'bg-[#0a5ba6] text-white'
                  }`}
                >
                  {totalChecksCount}
                </span>
              </div>
              <span className="mt-0.5 text-[10px] font-extrabold">History</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chart')}
              className={`flex flex-col items-center justify-center rounded-full py-1.5 transition ${
                activeTab === 'chart'
                  ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-md'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">Chart</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex flex-col items-center justify-center rounded-full py-1.5 transition ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-md'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">
                Settings
              </span>
            </button>
          </div>

          {/* Phone Home Indicator Pill */}
          <div className="mx-auto mt-1.5 h-1 w-28 rounded-full bg-slate-300/90" />
        </nav>
      </div>
    </div>
  )
}
