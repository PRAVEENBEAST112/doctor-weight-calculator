import React, { useEffect, useMemo, useState } from 'react'
import { BarChart3, Clock, Home, RefreshCw, Settings } from 'lucide-react'
import AuthGate from './components/AuthGate'
import CalculatorHome from './components/CalculatorHome'
import DigitalChartView from './components/DigitalChartView'
import Header, { QuickFeatureBanner } from './components/Header'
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
  LAST_SEEN_CHECKS: 'dwc_last_seen_checks_v1',
  LAST_SPLASH_AT: 'dwc_last_splash_at_v1',
}

const SPLASH_COOLDOWN_MS = 20 * 60 * 1000 // 20 minutes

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

const TAB_ORDER: ActiveTab[] = ['home', 'history', 'chart', 'settings']

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home')
  const [slideDirection, setSlideDirection] = useState<'right' | 'left'>('right')
  const [activeSubFocus, setActiveSubFocus] = useState<
    'calculator' | 'bmi' | 'status'
  >('calculator')

  const handleSelectTab = (nextTab: ActiveTab) => {
    if (nextTab === 'history') {
      setLastSeenChecksCount(totalChecksCount)
    }
    if (nextTab === activeTab) return
    const prevIdx = TAB_ORDER.indexOf(activeTab)
    const nextIdx = TAB_ORDER.indexOf(nextTab)
    setSlideDirection(nextIdx >= prevIdx ? 'right' : 'left')
    setActiveTab(nextTab)
  }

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
  const [lastSeenChecksCount, setLastSeenChecksCount] = useState<number>(() =>
    loadJson(STORAGE_KEYS.LAST_SEEN_CHECKS, 0)
  )
  const hasUnreadNotification = totalChecksCount > lastSeenChecksCount

  const [age, setAge] = useState<number>(33)
  const [heightCm, setHeightCm] = useState<number>(176)
  const [weightKg, setWeightKg] = useState<number>(78)
  const [lastSavedBanner, setLastSavedBanner] = useState<string | null>(null)
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      const last = Number(
        localStorage.getItem(STORAGE_KEYS.LAST_SPLASH_AT) || '0'
      )
      return !last || Date.now() - last >= SPLASH_COOLDOWN_MS
    } catch {
      return true
    }
  })
  const [splashFading, setSplashFading] = useState(false)
  const [splashBg, setSplashBg] = useState('#f4f7fb')

  const dismissSplash = () => {
    setSplashFading(true)
    setTimeout(() => setShowSplash(false), 400)
  }

  useEffect(() => {
    if (!showSplash) return
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_SPLASH_AT, String(Date.now()))
    } catch {}
    const fallback = setTimeout(dismissSplash, 5500)
    return () => clearTimeout(fallback)
  }, [showSplash])

  const syncSplashBgColor = (video: HTMLVideoElement) => {
    try {
      if (!video.videoWidth || !video.videoHeight) return
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(
        video,
        Math.floor(video.videoWidth * 0.5),
        Math.min(12, Math.floor(video.videoHeight * 0.04)),
        1,
        1,
        0,
        0,
        1,
        1
      )
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
      setSplashBg(`rgb(${r}, ${g}, ${b})`)
    } catch {}
  }

  useEffect(() => {
    const onSwUpdate = (e: Event) => {
      const worker = (e as CustomEvent<ServiceWorker>).detail
      if (worker) setWaitingWorker(worker)
    }
    window.addEventListener('dwc:sw-update', onSwUpdate)
    return () => window.removeEventListener('dwc:sw-update', onSwUpdate)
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

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.LAST_SEEN_CHECKS,
      JSON.stringify(lastSeenChecksCount)
    )
  }, [lastSeenChecksCount])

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

  const handleCalculateAndRecord = (personalInfo?: {
    name?: string
    armyNo?: string
    rank?: string
    trade?: string
    dob?: string
  }) => {
    const activeProfile = profiles.find(
      (p) => p.id === settings.activeProfileId
    )
    const customLabel = [personalInfo?.rank, personalInfo?.name?.trim()]
      .filter(Boolean)
      .join(' ')
    const profileName = customLabel || activeProfile?.name || 'Common'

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
      personName: personalInfo?.name?.trim() || undefined,
      armyNo: personalInfo?.armyNo?.trim() || undefined,
      rank: personalInfo?.rank || undefined,
      trade: personalInfo?.trade?.trim() || undefined,
      dob: personalInfo?.dob || undefined,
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
    setLastSeenChecksCount(0)
  }

  const handleLoadRecordIntoCalculator = (record: WeightCheckRecord) => {
    setAge(record.age)
    setHeightCm(record.heightCm)
    setWeightKg(record.weightKg)
    handleSelectTab('home')
  }

  const handleApplyCellToCalculator = (ageMid: number, cellHeightCm: number) => {
    setAge(ageMid)
    setHeightCm(cellHeightCm)
    handleSelectTab('home')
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
    setLastSeenChecksCount(0)
    setAge(33)
    setHeightCm(176)
    setWeightKg(73)
  }

  if (!isUnlocked && !showSplash) {
    return (
      <AuthGate
        canPromptBiometrics={!showSplash}
        onUnlock={() => setIsUnlocked(true)}
      />
    )
  }

  return (
    <div className="flex min-h-dvh w-full justify-center bg-gradient-to-b from-[#dcebfb] via-[#eaf3fc] to-[#dfeefb]">
      <div className="relative flex h-dvh w-full max-w-[480px] flex-col overflow-hidden sm:max-w-[640px] md:max-w-[780px] lg:max-w-[980px] xl:max-w-[1080px]">
        {/* Pinned Top Header */}
        <div className="z-30 shrink-0 bg-[#05356c] pt-[env(safe-area-inset-top)]">
          <Header
            activeTab={activeTab}
            activeSubFocus={activeSubFocus}
            totalChecksCount={totalChecksCount}
            hasUnreadNotification={hasUnreadNotification}
            subtitle={settings.clinicTitleSubtitle}
            onSelectTab={handleSelectTab}
            onSelectSubFocus={setActiveSubFocus}
          />
        </div>

        {/* Scrollable App Content */}
        <div className="phone-scroll relative flex-1 overflow-x-hidden overflow-y-auto pb-3">
          <QuickFeatureBanner
            activeTab={activeTab}
            activeSubFocus={activeSubFocus}
            totalChecksCount={totalChecksCount}
            onSelectTab={handleSelectTab}
            onSelectSubFocus={setActiveSubFocus}
          />
          <main className="px-3 pt-3">
            <div
              key={activeTab}
              className={
                slideDirection === 'right'
                  ? 'animate-slide-in-right'
                  : 'animate-slide-in-left'
              }
            >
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
                  onNavigate={handleSelectTab}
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
                  onNavigate={handleSelectTab}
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
            </div>
          </main>
        </div>

        {/* Pinned Bottom Footer Navigation */}
        <footer className="z-30 w-full shrink-0 border-t border-sky-200/90 bg-white px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_16px_rgba(12,62,118,0.08)]">
          <nav aria-label="Primary Bottom Navigation">
          <div className="relative grid grid-cols-4 items-center">
            {/* Sliding Active Tab Indicator */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/4 px-0.5 transition-transform duration-300 ease-out"
              style={{
                transform: `translateX(${TAB_ORDER.indexOf(activeTab) * 100}%)`,
              }}
            >
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#074282] to-[#0f6bc0] shadow-md" />
            </div>

            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className={`relative z-10 flex flex-col items-center justify-center rounded-full py-1.5 transition-colors duration-200 ${
                activeTab === 'home'
                  ? 'text-white'
                  : 'text-slate-700 hover:bg-sky-50/70'
              }`}
            >
              <Home className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">Home</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('history')}
              className={`relative z-10 flex flex-col items-center justify-center rounded-full py-1.5 transition-colors duration-200 ${
                activeTab === 'history'
                  ? 'text-white'
                  : 'text-slate-700 hover:bg-sky-50/70'
              }`}
            >
              <div className="relative">
                <Clock className="h-4 w-4" />
                {totalChecksCount > 0 && (
                  <span
                    className={`absolute -right-3.5 -top-1.5 rounded-full px-1 text-[8px] font-extrabold tabular-nums transition-colors ${
                      activeTab === 'history'
                        ? 'bg-amber-300 text-slate-900'
                        : 'bg-[#0a5ba6] text-white'
                    }`}
                  >
                    {totalChecksCount}
                  </span>
                )}
              </div>
              <span className="mt-0.5 text-[10px] font-extrabold">History</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('chart')}
              className={`relative z-10 flex flex-col items-center justify-center rounded-full py-1.5 transition-colors duration-200 ${
                activeTab === 'chart'
                  ? 'text-white'
                  : 'text-slate-700 hover:bg-sky-50/70'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">Chart</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('settings')}
              className={`relative z-10 flex flex-col items-center justify-center rounded-full py-1.5 transition-colors duration-200 ${
                activeTab === 'settings'
                  ? 'text-white'
                  : 'text-slate-700 hover:bg-sky-50/70'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span className="mt-0.5 text-[10px] font-extrabold">
                Settings
              </span>
            </button>
          </div>
          </nav>
        </footer>

        {/* Launch Splash Video Overlay (centered, cropped to hide watermark, 20-min cooldown) */}
        {showSplash && (
          <div
            style={{ backgroundColor: splashBg }}
            className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-400 ${
              splashFading ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <div className="relative flex items-center justify-center overflow-hidden rounded-[28px]">
              <video
                src="./splash-logo.mp4"
                autoPlay
                muted
                playsInline
                onLoadedData={(e) => syncSplashBgColor(e.currentTarget)}
                onPlay={(e) => syncSplashBgColor(e.currentTarget)}
                onEnded={dismissSplash}
                onError={dismissSplash}
                style={{ clipPath: 'inset(2% 5% 8% 5% round 24px)' }}
                className="h-auto w-64 max-h-[70dvh] object-contain sm:w-72"
              />
            </div>
            <button
              type="button"
              onClick={dismissSplash}
              className="absolute bottom-6 right-5 rounded-full bg-slate-900/10 px-3.5 py-1.5 text-[11px] font-bold text-slate-600 backdrop-blur-sm transition hover:bg-slate-900/20"
            >
              Skip
            </button>
          </div>
        )}

        {/* App Update Permission Prompt */}
        {waitingWorker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-[340px] rounded-2xl border border-white/80 bg-white p-4 shadow-2xl">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0a5ba6]">
                  <RefreshCw className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0c2749]">
                    Update Available
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    A new version of Doctor Weight Calculator is ready.
                  </p>
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWaitingWorker(null)}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={() => {
                    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
                    setWaitingWorker(null)
                  }}
                  className="flex-1 rounded-xl bg-[#0a5ba6] py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#074282] active:scale-[0.99]"
                >
                  Update Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
