import React, { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Award,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Flame,
  HeartPulse,
  Minus,
  Plus,
  Ruler,
  Scale,
  Sparkles,
  Table2,
  Target,
  User,
  UserCheck,
  X,
} from 'lucide-react'
import {
  formatHeight,
  formatWeight,
  formatWeightNumber,
} from '../data/doctorWeightChart'
import {
  ActiveTab,
  AppSettings,
  PatientProfile,
  WeightCalculationResult,
  WeightCheckRecord,
} from '../types'

function AnimatedNumber({
  value,
  triggerKey,
  decimals = 1,
  showSign = false,
}: {
  value: number
  triggerKey: number
  decimals?: number
  showSign?: boolean
}) {
  const [display, setDisplay] = useState(value)
  const lastTriggerRef = useRef(0)

  useEffect(() => {
    if (triggerKey === 0) {
      setDisplay(value)
      return
    }

    const shouldReplayFromZero = triggerKey !== lastTriggerRef.current
    lastTriggerRef.current = triggerKey
    const startVal = shouldReplayFromZero ? 0 : display
    const endVal = value

    let frameId = 0
    const duration = 1000
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = startVal + (endVal - startVal) * eased
      setDisplay(current)
      if (t < 1) {
        frameId = requestAnimationFrame(tick)
      } else {
        setDisplay(endVal)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [value, triggerKey])

  const rounded = Number(display.toFixed(decimals))
  const prefix = showSign && rounded > 0 ? '+' : ''
  return <>{`${prefix}${rounded.toFixed(decimals)}`}</>
}

const RANK_OPTIONS = [
  'Sep',
  'NK',
  'HAV',
  'HMT',
  'NB SUB',
  'SUB',
  'SUB MAJ',
] as const

interface CalculatorHomeProps {
  age: number
  heightCm: number
  weightKg: number
  result: WeightCalculationResult
  history: WeightCheckRecord[]
  totalChecksCount: number
  settings: AppSettings
  profiles: PatientProfile[]
  activeSubFocus: 'calculator' | 'bmi' | 'status'
  lastSavedBanner: string | null
  onChangeInputs: (age: number, heightCm: number, weightKg: number) => void
  onCalculateAndRecord: (personalInfo?: {
    name?: string
    rank?: string
    dob?: string
  }) => void
  onSelectProfile: (profileId: string) => void
  onNavigate: (tab: ActiveTab) => void
}

export default function CalculatorHome({
  age,
  heightCm,
  weightKg,
  result,
  history,
  totalChecksCount,
  settings,
  profiles,
  activeSubFocus,
  lastSavedBanner,
  onChangeInputs,
  onCalculateAndRecord,
  onSelectProfile,
  onNavigate,
}: CalculatorHomeProps) {
  const isImperial = settings.unitSystem === 'imperial'

  // Local string states so user can type freely without cursor jumps
  const [ageStr, setAgeStr] = useState(String(age))
  const [heightStr, setHeightStr] = useState(
    isImperial ? String(Math.round(heightCm / 2.54)) : String(heightCm)
  )
  const [weightStr, setWeightStr] = useState(
    isImperial ? (weightKg * 2.20462).toFixed(1) : String(weightKg)
  )
  const [showStepsModal, setShowStepsModal] = useState(false)
  const [calcAnimKey, setCalcAnimKey] = useState(0)
  const [gaugeFromZero, setGaugeFromZero] = useState(false)
  const [modeDropdownOpen, setModeDropdownOpen] = useState(false)
  const [rankDropdownOpen, setRankDropdownOpen] = useState(false)
  const [dobCalendarOpen, setDobCalendarOpen] = useState(false)
  const [calMonth, setCalMonth] = useState<number>(() => new Date().getMonth())
  const [calYear, setCalYear] = useState<number>(() => 1995)
  const modeDropdownRef = useRef<HTMLDivElement>(null)
  const rankDropdownRef = useRef<HTMLDivElement>(null)
  const dobCalendarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        modeDropdownRef.current &&
        !modeDropdownRef.current.contains(e.target as Node)
      ) {
        setModeDropdownOpen(false)
      }
      if (
        rankDropdownRef.current &&
        !rankDropdownRef.current.contains(e.target as Node)
      ) {
        setRankDropdownOpen(false)
      }
      if (
        dobCalendarRef.current &&
        !dobCalendarRef.current.contains(e.target as Node)
      ) {
        setDobCalendarOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const [detailsMode, setDetailsMode] = useState<'common' | 'personal'>(() => {
    try {
      return localStorage.getItem('dwc_details_mode_v1') === 'personal'
        ? 'personal'
        : 'common'
    } catch {
      return 'common'
    }
  })
  const [personName, setPersonName] = useState<string>(() => {
    try {
      return localStorage.getItem('dwc_person_name_v1') || ''
    } catch {
      return ''
    }
  })
  const [personRank, setPersonRank] = useState<string>(() => {
    try {
      return localStorage.getItem('dwc_person_rank_v1') || 'Sep'
    } catch {
      return 'Sep'
    }
  })
  const [personDob, setPersonDob] = useState<string>(() => {
    try {
      return localStorage.getItem('dwc_person_dob_v1') || ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('dwc_details_mode_v1', detailsMode)
    } catch {}
  }, [detailsMode])

  useEffect(() => {
    try {
      localStorage.setItem('dwc_person_name_v1', personName)
    } catch {}
  }, [personName])

  useEffect(() => {
    try {
      localStorage.setItem('dwc_person_rank_v1', personRank)
    } catch {}
  }, [personRank])

  useEffect(() => {
    try {
      localStorage.setItem('dwc_person_dob_v1', personDob)
    } catch {}
  }, [personDob])

  const applyDobDate = (day: number, monthIndex: number, year: number) => {
    const today = new Date()
    let calculatedAge = today.getFullYear() - year
    const m = today.getMonth() - monthIndex
    if (m < 0 || (m === 0 && today.getDate() < day)) {
      calculatedAge--
    }
    if (calculatedAge >= 10 && calculatedAge <= 110) {
      onChangeInputs(calculatedAge, heightCm, weightKg)
    }
  }

  const handleDobManualChange = (raw: string) => {
    const isDeleting = raw.length < personDob.length
    const digits = raw.replace(/\D/g, '').slice(0, 8)
    let formatted = digits

    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
    } else if (digits.length === 4 && !isDeleting) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/`
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`
    } else if (digits.length === 2 && !isDeleting) {
      formatted = `${digits}/`
    }

    setPersonDob(formatted)

    if (digits.length === 8) {
      const day = Number(digits.slice(0, 2))
      const month = Number(digits.slice(2, 4))
      const year = Number(digits.slice(4, 8))
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        const d = new Date(year, month - 1, day)
        if (
          d.getFullYear() === year &&
          d.getMonth() === month - 1 &&
          d.getDate() === day
        ) {
          setCalMonth(month - 1)
          setCalYear(year)
          applyDobDate(day, month - 1, year)
        }
      }
    }
  }

  const handleSelectCalendarDay = (day: number) => {
    const dd = String(day).padStart(2, '0')
    const mm = String(calMonth + 1).padStart(2, '0')
    setPersonDob(`${dd}/${mm}/${calYear}`)
    applyDobDate(day, calMonth, calYear)
    setDobCalendarOpen(false)
  }

  useEffect(() => {
    setAgeStr(String(age))
  }, [age])

  useEffect(() => {
    setHeightStr(
      isImperial ? String(Math.round(heightCm / 2.54)) : String(heightCm)
    )
  }, [heightCm, isImperial])

  useEffect(() => {
    setWeightStr(
      isImperial
        ? String(Number((weightKg * 2.20462).toFixed(1)))
        : String(weightKg)
    )
  }, [weightKg, isImperial])

  const commitAge = (val: string) => {
    setAgeStr(val)
    const num = Number(val)
    if (!Number.isNaN(num) && num >= 5 && num <= 110) {
      onChangeInputs(Math.round(num), heightCm, weightKg)
    }
  }

  const commitHeight = (val: string) => {
    setHeightStr(val)
    const num = Number(val)
    if (!Number.isNaN(num) && num > 0) {
      const cm = isImperial ? Math.round(num * 2.54) : Math.round(num)
      if (cm >= 100 && cm <= 230) {
        onChangeInputs(age, cm, weightKg)
      }
    }
  }

  const commitWeight = (val: string) => {
    setWeightStr(val)
    const num = Number(val)
    if (!Number.isNaN(num) && num > 0) {
      const kg = isImperial ? Number((num / 2.20462).toFixed(2)) : Number(num)
      if (kg >= 20 && kg <= 260) {
        onChangeInputs(age, heightCm, kg)
      }
    }
  }

  // Compute marker position on 3-zone spectrum bar (0%..100%)
  // Zone 1: Underweight (0% -> 33.3%), Zone 2: Ideal..+10% (33.3% -> 66.6%), Zone 3: Overweight (66.6% -> 100%)
  const computeMarkerPercent = (): number => {
    const { currentWeightKg, idealWeightKg, plus10WeightKg } = result
    const span = Math.max(2, plus10WeightKg - idealWeightKg)
    if (currentWeightKg < idealWeightKg) {
      const minBound = idealWeightKg - span * 2.2
      const ratio = (currentWeightKg - minBound) / (idealWeightKg - minBound)
      return Math.max(6, Math.min(33, ratio * 33.3))
    }
    if (currentWeightKg <= plus10WeightKg) {
      const ratio = (currentWeightKg - idealWeightKg) / span
      return 33.3 + ratio * 33.3
    }
    const maxBound = plus10WeightKg + span * 2.5
    const ratio = (currentWeightKg - plus10WeightKg) / (maxBound - plus10WeightKg)
    return Math.max(67, Math.min(94, 66.6 + ratio * 33.4))
  }

  const markerPercent = computeMarkerPercent()

  const activeProfile = profiles.find((p) => p.id === settings.activeProfileId)
  const unitLabel = isImperial ? 'lbs' : 'kg'

  const statusTheme =
    result.status === 'Overweight'
      ? {
          cardBg: 'bg-[#f6e5f2] border-[#e7c5df]',
          pillBg: 'bg-gradient-to-r from-[#d91c1c] to-[#ef3b2d] text-white',
          deltaText: `+${formatWeight(Math.abs(result.diffFromIdealKg), settings.unitSystem)} Overweight`,
          deltaColor: 'text-[#b91c1c]',
          pinBg: 'bg-[#d92626]',
          heartColor: 'text-[#be185d]',
        }
      : result.status === 'Underweight'
        ? {
            cardBg: 'bg-[#e4f2fe] border-[#bae0fd]',
            pillBg: 'bg-gradient-to-r from-[#0284c7] to-[#2563eb] text-white',
            deltaText: `-${formatWeight(Math.abs(result.diffFromIdealKg), settings.unitSystem)} Under Ideal`,
            deltaColor: 'text-[#0369a1]',
            pinBg: 'bg-[#0284c7]',
            heartColor: 'text-[#0284c7]',
          }
        : {
            cardBg: 'bg-[#e3f8ec] border-[#b7ebc9]',
            pillBg: 'bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white',
            deltaText:
              result.diffFromIdealKg === 0
                ? 'Exact Ideal Weight'
                : `+${formatWeight(result.diffFromIdealKg, settings.unitSystem)} (Within +10%)`,
            deltaColor: 'text-[#15803d]',
            pinBg: 'bg-[#168a38]',
            heartColor: 'text-[#15803d]',
          }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-start">
      {/* Card 1: Enter Your Details */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-3.5 shadow-[0_8px_24px_rgba(12,62,118,0.10)] backdrop-blur">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0e3f78] text-white shadow-sm">
              <Calculator className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-[15px] font-extrabold text-[#0c2749]">
              Enter Your Details
            </h2>
          </div>

          {/* Custom UI-Matched Common / Personal Dropdown */}
          <div ref={modeDropdownRef} className="relative">
            <button
              type="button"
              aria-label="Details Mode"
              aria-expanded={modeDropdownOpen}
              onClick={() => setModeDropdownOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-1 text-[11px] font-bold text-[#0c3c72] shadow-2xs transition hover:bg-sky-100/80 active:scale-95"
            >
              <UserCheck className="h-3 w-3 text-[#0f5ba7]" />
              <span>{detailsMode === 'personal' ? 'Personal' : 'Common'}</span>
              <ChevronDown
                className={`h-3 w-3 text-[#0f5ba7] transition-transform duration-200 ${
                  modeDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {modeDropdownOpen && (
              <div className="absolute right-0 top-full z-40 mt-1.5 w-32 overflow-hidden rounded-2xl border border-sky-200/90 bg-white p-1 shadow-[0_12px_28px_rgba(12,62,118,0.18)]">
                {(['common', 'personal'] as const).map((mode) => {
                  const active = detailsMode === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setDetailsMode(mode)
                        setModeDropdownOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[11px] font-bold transition ${
                        active
                          ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-xs'
                          : 'text-[#0c2749] hover:bg-sky-50'
                      }`}
                    >
                      <span>{mode === 'personal' ? 'Personal' : 'Common'}</span>
                      {active && <Check className="h-3 w-3" />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {/* Personal Information Section (Name, Rank, DOB) */}
          {detailsMode === 'personal' && (
            <div className="space-y-2 rounded-2xl border border-sky-200/90 bg-sky-50/60 p-2.5">
              {/* Name */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#dcebfb] bg-white px-2.5 py-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#dceeff] text-[#0c4a8a]">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <label
                    htmlFor="person-name-input"
                    className="text-[12px] font-bold text-[#0e294b]"
                  >
                    Name
                  </label>
                </div>
                <input
                  id="person-name-input"
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Enter name"
                  className="w-40 rounded-lg border border-[#8aa4c2] bg-white px-2.5 py-1 text-xs font-bold text-[#0c2340] outline-none focus:border-[#0a5ba6] sm:w-56"
                />
              </div>

              {/* Rank & DOB */}
              <div className="grid grid-cols-2 gap-2">
                <div
                  ref={rankDropdownRef}
                  className="relative flex flex-col gap-1 rounded-xl border border-[#dcebfb] bg-white px-2.5 py-1.5"
                >
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#0e294b]">
                    <Award className="h-3 w-3 text-[#0c4a8a]" />
                    Rank
                  </span>
                  <button
                    type="button"
                    aria-label="Select Rank"
                    aria-expanded={rankDropdownOpen}
                    onClick={() => setRankDropdownOpen((o) => !o)}
                    className="flex w-full items-center justify-between rounded-lg border border-[#8aa4c2] bg-sky-50/50 px-2.5 py-1 text-xs font-bold text-[#0c2340] transition hover:border-[#0a5ba6]"
                  >
                    <span>{personRank}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-[#0f5ba7] transition-transform duration-200 ${
                        rankDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {rankDropdownOpen && (
                    <div className="absolute left-0 top-full z-40 mt-1 w-full overflow-hidden rounded-2xl border border-sky-200/90 bg-white p-1 shadow-[0_12px_28px_rgba(12,62,118,0.18)]">
                      {RANK_OPTIONS.map((rank) => {
                        const active = personRank === rank
                        return (
                          <button
                            key={rank}
                            type="button"
                            onClick={() => {
                              setPersonRank(rank)
                              setRankDropdownOpen(false)
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-bold transition ${
                              active
                                ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-xs'
                                : 'text-[#0c2749] hover:bg-sky-50'
                            }`}
                          >
                            <span>{rank}</span>
                            {active && <Check className="h-3 w-3" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Hybrid Manual + UI-Matched Calendar DOB */}
                <div
                  ref={dobCalendarRef}
                  className="relative flex flex-col gap-1 rounded-xl border border-[#dcebfb] bg-white px-2.5 py-1.5"
                >
                  <label
                    htmlFor="person-dob-input"
                    className="flex items-center gap-1 text-[11px] font-bold text-[#0e294b]"
                  >
                    <Calendar className="h-3 w-3 text-[#0c4a8a]" />
                    DOB
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      id="person-dob-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={personDob}
                      onChange={(e) => handleDobManualChange(e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className="min-w-0 flex-1 rounded-lg border border-[#8aa4c2] bg-white px-2 py-1 text-[11px] font-bold text-[#0c2340] outline-none focus:border-[#0a5ba6]"
                    />
                    <button
                      type="button"
                      aria-label="Open DOB Calendar"
                      onClick={() => setDobCalendarOpen((o) => !o)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#0a5ba6] transition hover:bg-sky-100 active:scale-95"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {dobCalendarOpen && (
                    <div className="absolute right-0 top-full z-50 mt-1.5 w-64 rounded-2xl border border-sky-200/90 bg-white p-2.5 shadow-[0_14px_34px_rgba(12,62,118,0.22)]">
                      {/* Month & Year Controls */}
                      <div className="mb-2 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          aria-label="Previous Month"
                          onClick={() => {
                            if (calMonth === 0) {
                              setCalMonth(11)
                              setCalYear((y) => Math.max(1940, y - 1))
                            } else {
                              setCalMonth((m) => m - 1)
                            }
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-[#0c3c72] hover:bg-sky-100"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-1">
                          <select
                            aria-label="Birth Month"
                            value={calMonth}
                            onChange={(e) => setCalMonth(Number(e.target.value))}
                            className="rounded-lg border border-sky-200 bg-sky-50/70 px-1.5 py-0.5 text-[11px] font-bold text-[#0c3c72] outline-none"
                          >
                            {[
                              'Jan',
                              'Feb',
                              'Mar',
                              'Apr',
                              'May',
                              'Jun',
                              'Jul',
                              'Aug',
                              'Sep',
                              'Oct',
                              'Nov',
                              'Dec',
                            ].map((mName, idx) => (
                              <option key={mName} value={idx}>
                                {mName}
                              </option>
                            ))}
                          </select>

                          <select
                            aria-label="Birth Year"
                            value={calYear}
                            onChange={(e) => setCalYear(Number(e.target.value))}
                            className="rounded-lg border border-sky-200 bg-sky-50/70 px-1.5 py-0.5 text-[11px] font-bold text-[#0c3c72] outline-none"
                          >
                            {Array.from(
                              { length: new Date().getFullYear() - 1939 },
                              (_, i) => new Date().getFullYear() - i
                            ).map((yr) => (
                              <option key={yr} value={yr}>
                                {yr}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          aria-label="Next Month"
                          onClick={() => {
                            if (calMonth === 11) {
                              setCalMonth(0)
                              setCalYear((y) =>
                                Math.min(new Date().getFullYear(), y + 1)
                              )
                            } else {
                              setCalMonth((m) => m + 1)
                            }
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-[#0c3c72] hover:bg-sky-100"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Weekday Headers */}
                      <div className="grid grid-cols-7 text-center text-[10px] font-extrabold text-slate-400">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                          <div key={d} className="py-1">
                            {d}
                          </div>
                        ))}
                      </div>

                      {/* Days Grid */}
                      <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-bold tabular-nums">
                        {(() => {
                          const firstDay = new Date(
                            calYear,
                            calMonth,
                            1
                          ).getDay()
                          const daysInMonth = new Date(
                            calYear,
                            calMonth + 1,
                            0
                          ).getDate()
                          const cells: React.ReactNode[] = []
                          for (let i = 0; i < firstDay; i++) {
                            cells.push(<div key={`empty-${i}`} />)
                          }
                          for (let d = 1; d <= daysInMonth; d++) {
                            const formatted = `${String(d).padStart(2, '0')}/${String(
                              calMonth + 1
                            ).padStart(2, '0')}/${calYear}`
                            const isSelected = personDob === formatted
                            cells.push(
                              <button
                                key={d}
                                type="button"
                                onClick={() => handleSelectCalendarDay(d)}
                                className={`flex h-7 w-full items-center justify-center rounded-lg transition ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-[#074282] to-[#0f6bc0] text-white shadow-xs'
                                    : 'text-[#0c2749] hover:bg-sky-50'
                                }`}
                              >
                                {d}
                              </button>
                            )
                          }
                          return cells
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* Row 1: Age */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dcebfb] bg-gradient-to-r from-[#eff7ff] to-[#f8fbff] px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dceeff] text-[#0c4a8a]">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="age-input"
                  className="block truncate text-[13px] font-bold text-[#0e294b]"
                >
                  Age (Years)
                </label>
                <span className="block truncate text-[10px] font-medium text-slate-500">
                  Group: {result.ageGroupLabel}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Decrease age"
                onClick={() => onChangeInputs(Math.max(10, age - 1), heightCm, weightKg)}
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Minus className="h-3 w-3" />
              </button>
              <div className="flex w-[108px] items-center justify-between rounded-xl border border-[#8aa4c2] bg-white px-2.5 py-1 shadow-inner focus-within:border-[#0a5ba6]">
                <input
                  id="age-input"
                  type="number"
                  min={5}
                  max={110}
                  value={ageStr}
                  onChange={(e) => commitAge(e.target.value)}
                  className="w-12 bg-transparent text-base font-extrabold text-[#0c2340] outline-none tabular-nums"
                />
                <span className="text-[10px] font-semibold text-slate-500">Yrs</span>
              </div>
              <button
                type="button"
                aria-label="Increase age"
                onClick={() => onChangeInputs(Math.min(100, age + 1), heightCm, weightKg)}
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Row 2: Height */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dcebfb] bg-gradient-to-r from-[#eff7ff] to-[#f8fbff] px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dceeff] text-[#0c4a8a]">
                <Ruler className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="height-input"
                  className="block truncate text-[13px] font-bold text-[#0e294b]"
                >
                  Height ({isImperial ? 'in' : 'cm'})
                </label>
                <span className="block truncate text-[10px] font-medium text-slate-500">
                  {isImperial
                    ? `${formatHeight(heightCm, 'imperial')} (${heightCm} cm)`
                    : `Chart: 156–190 cm`}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Decrease height"
                onClick={() =>
                  onChangeInputs(age, Math.max(120, heightCm - 1), weightKg)
                }
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Minus className="h-3 w-3" />
              </button>
              <div className="flex w-[108px] items-center justify-between rounded-xl border border-[#8aa4c2] bg-white px-2.5 py-1 shadow-inner focus-within:border-[#0a5ba6]">
                <input
                  id="height-input"
                  type="number"
                  min={isImperial ? 45 : 110}
                  max={isImperial ? 90 : 230}
                  value={heightStr}
                  onChange={(e) => commitHeight(e.target.value)}
                  className="w-12 bg-transparent text-base font-extrabold text-[#0c2340] outline-none tabular-nums"
                />
                <span className="text-[10px] font-semibold text-slate-500">
                  {isImperial ? 'in' : 'cm'}
                </span>
              </div>
              <button
                type="button"
                aria-label="Increase height"
                onClick={() =>
                  onChangeInputs(age, Math.min(220, heightCm + 1), weightKg)
                }
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Row 3: Current Weight */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#dcebfb] bg-gradient-to-r from-[#eff7ff] to-[#f8fbff] px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dceeff] text-[#0c4a8a]">
                <Scale className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="weight-input"
                  className="block truncate text-[13px] font-bold text-[#0e294b]"
                >
                  Current Weight ({unitLabel})
                </label>
                <span className="block truncate text-[10px] font-medium text-slate-500">
                  BMI: {result.bmi} ({result.bmiCategory})
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Decrease weight"
                onClick={() =>
                  onChangeInputs(
                    age,
                    heightCm,
                    Number(Math.max(25, weightKg - 0.5).toFixed(1))
                  )
                }
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Minus className="h-3 w-3" />
              </button>
              <div className="flex w-[108px] items-center justify-between rounded-xl border border-[#8aa4c2] bg-white px-2.5 py-1 shadow-inner focus-within:border-[#0a5ba6]">
                <input
                  id="weight-input"
                  type="number"
                  step="0.5"
                  min={20}
                  max={500}
                  value={weightStr}
                  onChange={(e) => commitWeight(e.target.value)}
                  className="w-12 bg-transparent text-base font-extrabold text-[#0c2340] outline-none tabular-nums"
                />
                <span className="text-[10px] font-semibold text-slate-500">
                  {unitLabel}
                </span>
              </div>
              <button
                type="button"
                aria-label="Increase weight"
                onClick={() =>
                  onChangeInputs(
                    age,
                    heightCm,
                    Number(Math.min(250, weightKg + 0.5).toFixed(1))
                  )
                }
                className="flex h-8 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-95"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Primary Calculate CTA matching reference glossy blue->green pill */}
        <div className="mt-3 flex flex-col items-center">
          <button
            type="button"
            onClick={() => {
              setCalcAnimKey((k) => k + 1)
              setGaugeFromZero(true)
              requestAnimationFrame(() => {
                requestAnimationFrame(() => setGaugeFromZero(false))
              })
              onCalculateAndRecord(
                detailsMode === 'personal'
                  ? {
                      name: personName,
                      rank: personRank,
                      dob: personDob,
                    }
                  : undefined
              )
            }}
            className="group relative flex w-full items-center justify-between rounded-full bg-gradient-to-r from-[#0264c8] via-[#06969c] to-[#0ca638] px-5 py-2.5 text-white shadow-[0_6px_16px_rgba(8,126,139,0.35)] transition hover:brightness-105 active:scale-[0.99]"
          >
            <span className="w-4" />
            <span className="flex items-center gap-2 text-base font-extrabold tracking-wide">
              <Calculator className="h-5 w-5" />
              Calculate
            </span>
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>

          {lastSavedBanner && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {lastSavedBanner}
            </div>
          )}
        </div>
      </section>

      {/* Card 2: Your Result (Based on Doctor Weight Chart) */}
      <section className="overflow-hidden rounded-3xl border border-white/90 bg-white/95 p-3.5 shadow-[0_8px_24px_rgba(12,62,118,0.10)] backdrop-blur">
        <div className="mb-3 flex items-center justify-between gap-1.5">
          {/* Ribbon Header */}
          <div className="-ml-3.5 flex shrink-0 items-center gap-1.5 rounded-r-full bg-gradient-to-r from-[#083872] to-[#1362b3] py-1 pl-3.5 pr-4 text-white shadow-sm">
            <Target className="h-3.5 w-3.5 text-sky-200" />
            <h2 className="text-[13px] font-extrabold tracking-wide">
              Your Result
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chart')}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100/90 px-2.5 py-1 text-[10px] font-bold text-slate-700 transition hover:bg-sky-50"
          >
            <Table2 className="h-3 w-3 text-[#0b5fa6]" />
            Based on Weight Chart
          </button>
        </div>

        {/* Interpolation / Out-of-bounds clinical note when applicable */}
        {(result.isInterpolated || result.isOutOfChartBounds) && (
          <div className="mb-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-2.5 py-1.5 text-[11px] font-medium text-sky-900">
            {result.isInterpolated
              ? `Height ${result.heightCm} cm interpolated between ${result.heightCm - 1} & ${result.heightCm + 1} cm.`
              : `Height ${result.heightCm} cm estimated outside 156–190 cm chart.`}
          </div>
        )}

        {/* 4 Signature Phone Cards in 4-Column Row matching reference screenshot */}
        <div className="grid grid-cols-4 gap-1.5">
          {/* Card A: Ideal Weight */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-[#c7ebd1] bg-[#e5f7ea] px-1.5 py-2.5 text-center">
            <div className="flex h-6 w-7 items-center justify-center rounded-md bg-white/80 text-[#157f3b]">
              <Scale className="h-3.5 w-3.5" />
            </div>
            <span className="mt-1 text-[10px] font-bold leading-tight text-[#144327]">
              Ideal Weight
            </span>
            <div className="mt-1 text-[15px] font-extrabold leading-none text-[#0c4a23] tabular-nums">
              <AnimatedNumber
                triggerKey={calcAnimKey}
                value={
                  isImperial
                    ? result.idealWeightKg * 2.20462
                    : result.idealWeightKg
                }
              />{' '}
              <span className="text-[10px] font-bold">{unitLabel}</span>
            </div>
          </div>

          {/* Card B: Current Weight */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#bfe1f9] bg-[#dff0fc] px-1.5 py-2.5 text-center">
            <div className="flex h-6 w-7 items-center justify-center rounded-md bg-white/80 text-[#0c5699]">
              <Scale className="h-3.5 w-3.5" />
            </div>
            <span className="mt-1.5 whitespace-nowrap text-[9.5px] font-bold leading-tight text-[#0f345b]">
              Current Weight
            </span>
            <div className="mt-1.5 text-[15px] font-extrabold leading-none text-[#082444] tabular-nums">
              <AnimatedNumber
                triggerKey={calcAnimKey}
                value={
                  isImperial
                    ? result.currentWeightKg * 2.20462
                    : result.currentWeightKg
                }
              />{' '}
              <span className="text-[10px] font-bold">{unitLabel}</span>
            </div>
          </div>

          {/* Card C: +10% Weight */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-[#f5dfa3] bg-[#fff3cf] px-1.5 py-2.5 text-center">
            <span className="rounded-full bg-[#f59e0b] px-2 py-0.5 text-[9px] font-extrabold text-white">
              +10%
            </span>
            <span className="mt-1 text-[10px] font-bold leading-tight text-[#573409]">
              +10% Weight
            </span>
            <div className="mt-1 text-[15px] font-extrabold leading-none text-[#6b3406] tabular-nums">
              <AnimatedNumber
                triggerKey={calcAnimKey}
                value={
                  isImperial
                    ? result.plus10WeightKg * 2.20462
                    : result.plus10WeightKg
                }
              />{' '}
              <span className="text-[10px] font-bold">{unitLabel}</span>
            </div>
          </div>

          {/* Card D: Weight Status */}
          <div
            className={`flex flex-col items-center justify-between rounded-2xl border px-1 py-2 text-center transition-colors duration-300 ${statusTheme.cardBg} ${
              activeSubFocus === 'status' ? 'ring-2 ring-[#0b5fa6]' : ''
            }`}
          >
            <HeartPulse className={`h-4 w-4 transition-colors duration-300 ${statusTheme.heartColor}`} />
            <span className="mt-0.5 text-[10px] font-bold leading-tight text-[#2b1b3d]">
              Weight Status
            </span>
            <span
              className={`mt-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold leading-tight transition-colors duration-300 ${statusTheme.pillBg}`}
            >
              {result.status}
            </span>
            <div
              key={result.status === 'Overweight' ? `ow-${calcAnimKey}` : 'normal'}
              className={`mt-1 font-extrabold leading-none tabular-nums transition-colors duration-300 ${statusTheme.deltaColor} ${
                result.status === 'Overweight'
                  ? `text-[22px] ${calcAnimKey > 0 ? 'animate-overweight-grow' : ''}`
                  : 'text-[13px]'
              }`}
            >
              <AnimatedNumber
                triggerKey={calcAnimKey}
                value={
                  isImperial
                    ? result.diffFromPlus10Kg * 2.20462
                    : result.diffFromPlus10Kg
                }
                showSign
              />{' '}
              <span className="text-[10px] font-bold">{unitLabel}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Visual Range Gauge */}
        <div className="mt-4 px-1.5 pb-0.5">
          {/* Floating Marker Callout */}
          <div className="relative h-7">
            <div
              className={`absolute ${
                gaugeFromZero ? 'transition-none' : 'transition-all duration-1000 ease-out'
              } ${
                (gaugeFromZero ? 0 : markerPercent) <= 18
                  ? 'left-0'
                  : markerPercent >= 82
                    ? 'right-0'
                    : '-translate-x-1/2'
              }`}
              style={
                (gaugeFromZero ? 0 : markerPercent) <= 18 || markerPercent >= 82
                  ? undefined
                  : { left: `${gaugeFromZero ? 0 : markerPercent}%` }
              }
            >
              <div
                className={`whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-extrabold text-white shadow-md tabular-nums ${statusTheme.pinBg}`}
              >
                Your Weight: {formatWeight(result.currentWeightKg, settings.unitSystem)}
              </div>
            </div>
          </div>

          {/* 3-Zone Gradient Bar */}
          <div className="relative h-3 w-full rounded-full bg-slate-200/70 shadow-inner">
            <div
              key={`bar-${calcAnimKey}`}
              className={`h-full w-full rounded-full bg-gradient-to-r from-[#0ea5e9] via-[#22c55e] via-55% to-[#ef4444] ${
                calcAnimKey > 0 ? 'animate-gauge-sweep' : ''
              }`}
            />
            {/* Zone Divider Ticks */}
            <div
              className="absolute top-0 h-3 w-0.5 bg-white/80"
              style={{ left: '33.3%' }}
            />
            <div
              className="absolute top-0 h-3 w-0.5 bg-white/80"
              style={{ left: '66.6%' }}
            />
            {/* Marker Dot */}
            <div
              className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white bg-[#15803d] shadow-md ${
                gaugeFromZero ? 'transition-none' : 'transition-all duration-1000 ease-out'
              }`}
              style={{
                left: `${gaugeFromZero ? 0 : markerPercent}%`,
                backgroundColor:
                  result.status === 'Overweight'
                    ? '#dc2626'
                    : result.status === 'Underweight'
                      ? '#0284c7'
                      : '#16a34a',
              }}
            />
          </div>

          {/* Threshold Labels */}
          <div className="mt-2 grid grid-cols-3 text-center text-[10px] leading-tight">
            <div>
              <div className="font-extrabold text-[#0c2d52] tabular-nums">
                &lt; {formatWeight(result.idealWeightKg, settings.unitSystem)}
              </div>
              <div className="font-semibold text-slate-600">Underweight</div>
            </div>
            <div>
              <div className="font-extrabold text-[#0c2d52] tabular-nums">
                {formatWeightNumber(result.idealWeightKg, settings.unitSystem)} –{' '}
                {formatWeight(result.plus10WeightKg, settings.unitSystem)}
              </div>
              <div className="font-extrabold text-[#15803d]">Ideal Range</div>
            </div>
            <div>
              <div className="font-extrabold text-[#b91c1c] tabular-nums">
                &gt; {formatWeight(result.plus10WeightKg, settings.unitSystem)}
              </div>
              <div className="font-semibold text-slate-700">Above Ideal</div>
              <div className="font-extrabold text-[#b91c1c]">(Overweight)</div>
            </div>
          </div>
        </div>

        {/* Doctor Health Insights & BMI Panel (shown if enabled in Settings or BMI quick tab clicked) */}
        {(settings.showHealthInsights || activeSubFocus === 'bmi') && (
          <div
            className={`mt-4 rounded-2xl border p-3.5 transition ${
              activeSubFocus === 'bmi'
                ? 'border-sky-400 bg-sky-50/90 ring-2 ring-sky-300/50'
                : 'border-slate-200/80 bg-[#f6faff]'
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0c437a]">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                Doctor Clinical Insights &amp; BMI
              </span>
              {activeProfile?.targetWeightKg && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800 tabular-nums">
                  Goal: {formatWeight(activeProfile.targetWeightKg, settings.unitSystem)} (
                  {weightKg > activeProfile.targetWeightKg
                    ? `-${formatWeight(weightKg - activeProfile.targetWeightKg, settings.unitSystem)} to go`
                    : 'Goal Reached!'}
                  )
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white p-2.5 shadow-2xs ring-1 ring-slate-200/70">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                  <Activity className="h-3.5 w-3.5 text-blue-600" />
                  BMI Score
                </div>
                <div className="mt-0.5 text-base font-extrabold text-[#0c2749] tabular-nums">
                  {result.bmi}
                </div>
                <div className="text-[10px] font-semibold text-blue-700">
                  {result.bmiCategory}
                </div>
              </div>

              <div className="rounded-xl bg-white p-2.5 shadow-2xs ring-1 ring-slate-200/70">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                  <Droplets className="h-3.5 w-3.5 text-cyan-600" />
                  Daily Water
                </div>
                <div className="mt-0.5 text-base font-extrabold text-[#0c2749] tabular-nums">
                  {result.dailyWaterLiters} L
                </div>
                <div className="text-[10px] font-semibold text-cyan-700">
                  Hydration Guide
                </div>
              </div>

              <div className="rounded-xl bg-white p-2.5 shadow-2xs ring-1 ring-slate-200/70">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500">
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  Target Intake
                </div>
                <div className="mt-0.5 text-base font-extrabold text-[#0c2749] tabular-nums">
                  {result.dailyCaloriesKcal} kcal
                </div>
                <div className="text-[10px] font-semibold text-amber-700">
                  Ideal Maintenance
                </div>
              </div>
            </div>

            {/* Compact View Trigger for Simple Condition-Based Steps */}
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 shadow-2xs ring-1 ring-slate-200/70">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[11px] font-extrabold text-[#0c2749]">
                  Simple Steps
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white ${
                    result.status === 'Overweight'
                      ? 'bg-[#dc2626]'
                      : result.status === 'Underweight'
                        ? 'bg-[#0284c7]'
                        : 'bg-[#16a34a]'
                  }`}
                >
                  {result.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowStepsModal(true)}
                className="shrink-0 rounded-lg bg-[#0a5ba6] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-2xs transition hover:bg-[#074282] active:scale-95"
              >
                View
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Popup Modal for Simple Condition-Based Steps */}
      {showStepsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
          onClick={() => setShowStepsModal(false)}
        >
          <div
            className="w-full max-w-[356px] rounded-2xl border border-white/80 bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-xs font-extrabold text-[#0c2749]">
                  Simple Steps for Your Condition
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white ${
                    result.status === 'Overweight'
                      ? 'bg-[#dc2626]'
                      : result.status === 'Underweight'
                        ? 'bg-[#0284c7]'
                        : 'bg-[#16a34a]'
                  }`}
                >
                  {result.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowStepsModal(false)}
                aria-label="Close popup"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="mt-3 space-y-2 text-[11.5px] leading-snug text-slate-700">
              {result.status === 'Overweight' && (
                <>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>
                      <strong>Target:</strong> Reduce by{' '}
                      {formatWeight(Math.abs(result.diffFromIdealKg), settings.unitSystem)} gradually
                      (~0.5 kg/week) toward {formatWeight(result.idealWeightKg, settings.unitSystem)}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>
                      <strong>Diet:</strong> Cut sugary drinks &amp; fried snacks; fill half your plate with veggies and lean protein.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>
                      <strong>Exercise:</strong> Brisk walking (30–40 min / 8,000+ steps daily), cycling, swimming, or light jogging + 15 min stretching/yoga.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <span>
                      <strong>Habit:</strong> Drink {result.dailyWaterLiters} L water, take stairs over elevators, and sleep 7–8 hrs.
                    </span>
                  </li>
                </>
              )}

              {result.status === 'Underweight' && (
                <>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span>
                      <strong>Target:</strong> Gain{' '}
                      {formatWeight(Math.abs(result.diffFromIdealKg), settings.unitSystem)} steadily
                      to reach {formatWeight(result.idealWeightKg, settings.unitSystem)}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span>
                      <strong>Diet:</strong> Eat 5–6 small nutrient-rich meals daily (nuts, eggs, dairy, whole grains).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span>
                      <strong>Exercise:</strong> Bodyweight strength training (push-ups, squats, planks) 3×/week + 20 min light walking or yoga.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span>
                      <strong>Recovery:</strong> Drink {result.dailyWaterLiters} L water and get 7–9 hrs sleep for muscle growth.
                    </span>
                  </li>
                </>
              )}

              {result.status === 'Ideal Range' && (
                <>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Target:</strong> You are in the healthy zone — stay near{' '}
                      {formatWeight(result.idealWeightKg, settings.unitSystem)} (under {formatWeight(result.plus10WeightKg, settings.unitSystem)}).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Diet:</strong> Maintain ~{result.dailyCaloriesKcal} kcal/day with balanced protein, fiber &amp; {result.dailyWaterLiters} L water.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Exercise:</strong> 30 min daily walking, jogging, or cycling + 2×/week bodyweight/core workouts &amp; stretching.
                    </span>
                  </li>
                </>
              )}
            </ul>

            <button
              type="button"
              onClick={() => setShowStepsModal(false)}
              className="mt-3 w-full rounded-xl bg-[#0a5ba6] py-2 text-xs font-extrabold text-white transition hover:bg-[#074282] active:scale-[0.99]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
