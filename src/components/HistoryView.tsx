import React, { useMemo, useState } from 'react'
import {
  Award,
  CalendarCheck2,
  Clock,
  Download,
  Hash,
  Printer,
  RotateCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  formatHeight,
  formatWeight,
  formatWeightNumber,
} from '../data/doctorWeightChart'
import {
  ActiveTab,
  AppSettings,
  WeightCheckRecord,
  WeightStatusType,
} from '../types'

interface HistoryViewProps {
  history: WeightCheckRecord[]
  totalChecksCount: number
  settings: AppSettings
  onDeleteRecord: (id: string) => void
  onClearHistory: () => void
  onLoadRecordIntoCalculator: (record: WeightCheckRecord) => void
  onNavigate: (tab: ActiveTab) => void
}

export default function HistoryView({
  history,
  totalChecksCount,
  settings,
  onDeleteRecord,
  onClearHistory,
  onLoadRecordIntoCalculator,
  onNavigate,
}: HistoryViewProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | WeightStatusType>('ALL')
  const [profileFilter, setProfileFilter] = useState<string>('ALL')
  const [confirmClear, setConfirmClear] = useState(false)

  const isImperial = settings.unitSystem === 'imperial'
  const unitLabel = isImperial ? 'lbs' : 'kg'

  const uniqueProfiles = useMemo(() => {
    const names = new Set(history.map((h) => h.profileName || 'Self'))
    return Array.from(names)
  }, [history])

  const checksToday = useMemo(() => {
    const todayStr = new Date().toDateString()
    return history.filter((h) => new Date(h.timestamp).toDateString() === todayStr)
      .length
  }, [history])

  const idealRangeHits = useMemo(
    () => history.filter((h) => h.status === 'Ideal Range').length,
    [history]
  )

  const weightTrendDelta = useMemo(() => {
    if (history.length < 2) return null
    const newest = history[0].weightKg
    const oldest = history[history.length - 1].weightKg
    return Number((newest - oldest).toFixed(1))
  }, [history])

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false
      if (profileFilter !== 'ALL' && item.profileName !== profileFilter)
        return false
      return true
    })
  }, [history, statusFilter, profileFilter])

  // Chronological last 8 records for SVG progress graph
  const chartPoints = useMemo(() => {
    return [...filteredHistory].slice(0, 8).reverse()
  }, [filteredHistory])

  const exportCsv = () => {
    if (history.length === 0) return
    const headers = [
      'Check #',
      'Date & Time',
      'Profile',
      'Age (Years)',
      'Height (cm)',
      'Weight (kg)',
      'Ideal Weight (kg)',
      '+10% Weight (kg)',
      'BMI',
      'Status',
    ]
    const rows = history.map((r) => [
      r.checkNumber,
      new Date(r.timestamp).toLocaleString(),
      `"${(r.profileName || 'Self').replace(/"/g, '""')}"`,
      r.age,
      r.heightCm,
      r.weightKg,
      r.idealKg,
      r.plus10Kg,
      r.bmi,
      r.status,
    ])
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'doctor-weight-history.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-4">
      {/* Check Counter Summary Hero */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#094e96]">
              <Hash className="h-3 w-3" />
              Weight Check Counter
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-[#0c2749] sm:text-xl">
              How Many Times Checked
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Every calculation is tracked with a sequential check number and timestamp.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-[#0b4d8c] transition hover:bg-sky-100 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* 4 Check Stat Cards */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-[#074282] to-[#0f6ec4] p-3.5 text-white shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-sky-100">
              <span>Total Checked</span>
              <Hash className="h-4 w-4 text-sky-200" />
            </div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums sm:text-3xl">
              {totalChecksCount}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-sky-100/90">
              {totalChecksCount === 1 ? 'Time Recorded' : 'Times Recorded'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#cde4fb] bg-[#eef6ff] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#0d457d]">
              <span>Checked Today</span>
              <CalendarCheck2 className="h-4 w-4 text-[#0c5ca8]" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#0a2b52] tabular-nums sm:text-3xl">
              {checksToday}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
              Today&apos;s Check-ins
            </div>
          </div>

          <div className="rounded-2xl border border-[#c6ebd3] bg-[#eaf9ef] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#146534]">
              <span>Ideal Range Hits</span>
              <Award className="h-4 w-4 text-[#16a34a]" />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#0e4a25] tabular-nums sm:text-3xl">
              {idealRangeHits}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-emerald-700/80">
              Out of {history.length} saved logs
            </div>
          </div>

          <div className="rounded-2xl border border-[#f2dec1] bg-[#fff7eb] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#78430b]">
              <span>Overall Change</span>
              {weightTrendDelta !== null && weightTrendDelta <= 0 ? (
                <TrendingDown className="h-4 w-4 text-emerald-600" />
              ) : (
                <TrendingUp className="h-4 w-4 text-amber-600" />
              )}
            </div>
            <div className="mt-1 text-xl font-extrabold text-[#4d2a05] tabular-nums sm:text-2xl">
              {weightTrendDelta === null
                ? '—'
                : `${weightTrendDelta > 0 ? '+' : ''}${formatWeight(weightTrendDelta, settings.unitSystem)}`}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-amber-800/80">
              Since earliest check
            </div>
          </div>
        </div>

        {/* Visual Weight Trend Chart across Checks */}
        {chartPoints.length >= 2 && (
          <div className="mt-4 rounded-2xl border border-slate-200/80 bg-[#f8fbff] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0f345e]">
                Weight Progress Across Recent Checks ({unitLabel})
              </span>
              <span className="text-[11px] font-semibold text-emerald-700">
                Dashed green = Ideal Weight
              </span>
            </div>
            {(() => {
              const allVals = chartPoints.flatMap((p) => [
                p.weightKg,
                p.idealKg,
                p.plus10Kg,
              ])
              const minV = Math.min(...allVals) - 3
              const maxV = Math.max(...allVals) + 3
              const range = Math.max(4, maxV - minV)
              const w = 560
              const h = 130
              const padX = 36
              const padY = 20

              const getX = (idx: number) =>
                padX +
                (idx / Math.max(1, chartPoints.length - 1)) * (w - padX * 2)
              const getY = (val: number) =>
                h - padY - ((val - minV) / range) * (h - padY * 2)

              const weightPath = chartPoints
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.weightKg)}`)
                .join(' ')
              const idealPath = chartPoints
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.idealKg)}`)
                .join(' ')

              return (
                <svg
                  viewBox={`0 0 ${w} ${h}`}
                  className="h-32 w-full overflow-visible"
                >
                  <path
                    d={idealPath}
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={weightPath}
                    fill="none"
                    stroke="#0a5ba6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {chartPoints.map((pt, idx) => (
                    <g key={pt.id}>
                      <circle
                        cx={getX(idx)}
                        cy={getY(pt.weightKg)}
                        r="4.5"
                        fill={
                          pt.status === 'Overweight'
                            ? '#dc2626'
                            : pt.status === 'Underweight'
                              ? '#0284c7'
                              : '#16a34a'
                        }
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        x={getX(idx)}
                        y={getY(pt.weightKg) - 9}
                        textAnchor="middle"
                        className="fill-[#0c2749] text-[10px] font-bold"
                      >
                        {formatWeightNumber(pt.weightKg, settings.unitSystem)}
                      </text>
                      <text
                        x={getX(idx)}
                        y={h - 3}
                        textAnchor="middle"
                        className="fill-slate-500 text-[9px] font-semibold"
                      >
                        #{pt.checkNumber}
                      </text>
                    </g>
                  ))}
                </svg>
              )
            })()}
          </div>
        )}
      </section>

      {/* Full History Log Table */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Ideal Range', 'Overweight', 'Underweight'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    statusFilter === st
                      ? 'bg-[#0a5ba6] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL' ? `All (${history.length})` : st}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            {uniqueProfiles.length > 1 && (
              <select
                aria-label="Filter by profile"
                value={profileFilter}
                onChange={(e) => setProfileFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700"
              >
                <option value="ALL">All Profiles</option>
                {uniqueProfiles.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}

            {history.length > 0 &&
              (!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory()
                      setConfirmClear(false)
                    }}
                    className="rounded-xl bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center">
            <Clock className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-bold text-slate-700">
              No matching weight checks found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Go to Home and tap Calculate to log a new weight check.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mt-3 rounded-full bg-[#0a5ba6] px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#084b8a]"
            >
              Go to Calculator
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#dce9f7]">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="bg-[#dfeaf6] text-[11px] font-extrabold text-[#123258]">
                  <th className="px-3 py-2.5">Check #</th>
                  <th className="px-3 py-2.5">Date &amp; Time</th>
                  <th className="px-2.5 py-2.5">Profile</th>
                  <th className="px-2.5 py-2.5 text-center">Age</th>
                  <th className="px-2.5 py-2.5 text-center">Height</th>
                  <th className="px-2.5 py-2.5 text-center">
                    Weight ({unitLabel})
                  </th>
                  <th className="px-2.5 py-2.5 text-center">
                    Ideal ({unitLabel})
                  </th>
                  <th className="px-2.5 py-2.5 text-center">
                    +10% ({unitLabel})
                  </th>
                  <th className="px-2.5 py-2.5 text-center">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white font-semibold text-slate-800 tabular-nums">
                {filteredHistory.map((item) => {
                  const d = new Date(item.timestamp)
                  const dateLabel = d.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                  const timeLabel = d.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                  return (
                    <tr key={item.id} className="hover:bg-sky-50/50">
                      <td className="px-3 py-2.5 font-extrabold text-[#0a5ba6]">
                        #{item.checkNumber}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div className="font-bold text-slate-800">{dateLabel}</div>
                        <div className="text-[10px] text-slate-500">{timeLabel}</div>
                      </td>
                      <td className="px-2.5 py-2.5 font-bold text-slate-700">
                        {item.profileName || 'Self'}
                      </td>
                      <td className="px-2.5 py-2.5 text-center">{item.age} Y</td>
                      <td className="px-2.5 py-2.5 text-center">
                        {formatHeight(item.heightCm, settings.unitSystem)}
                      </td>
                      <td className="px-2.5 py-2.5 text-center font-extrabold text-[#0c2749]">
                        {formatWeightNumber(item.weightKg, settings.unitSystem)}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-emerald-700">
                        {formatWeightNumber(item.idealKg, settings.unitSystem)}
                      </td>
                      <td className="px-2.5 py-2.5 text-center text-amber-800">
                        {formatWeightNumber(item.plus10Kg, settings.unitSystem)}
                      </td>
                      <td className="px-2.5 py-2.5 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white ${
                            item.status === 'Overweight'
                              ? 'bg-[#dc2626]'
                              : item.status === 'Underweight'
                                ? 'bg-[#0284c7]'
                                : 'bg-[#16a34a]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            title="Load into Calculator"
                            onClick={() => onLoadRecordIntoCalculator(item)}
                            className="rounded-lg bg-sky-50 p-1.5 text-[#0a5ba6] transition hover:bg-sky-100"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete check record"
                            onClick={() => onDeleteRecord(item.id)}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
