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

  const exportExcel = () => {
    if (history.length === 0) return
    const escapeHtml = (val: string | number) =>
      String(val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

    const headers: { label: string; html: string }[] = [
      { label: 'S No', html: 'S No' },
      { label: 'Rank', html: 'Rank' },
      { label: 'Name', html: 'Name' },
      { label: 'DOB', html: 'DOB' },
      { label: 'Age', html: 'Age' },
      { label: 'Height', html: 'Height' },
      {
        label: 'Auth Body Weight (Max)',
        html: 'Auth Body<br/>Weight<br/>(Max)',
      },
      {
        label: 'Possible WT (+10%)',
        html: 'Possible<br/>WT<br/>(+10%)',
      },
      { label: 'Actual WT', html: 'Actual WT' },
      {
        label: 'Over Wt (Beyond +10%)',
        html: 'Over Wt<br/>(Beyond<br/>+10%)',
      },
      {
        label: '% Over Wt (Wrt IBW)',
        html: '% Over Wt<br/>(Wrt IBW)',
      },
    ]
    const rows = history.map((r, idx) => {
      const overBeyondPlus10 =
        r.weightKg > r.plus10Kg
          ? Number((r.weightKg - r.plus10Kg).toFixed(2))
          : 0
      const pctOverIbw =
        r.weightKg > r.idealKg && r.idealKg > 0
          ? `${(((r.weightKg - r.idealKg) / r.idealKg) * 100).toFixed(1)}%`
          : '0%'

      return [
        idx + 1,
        r.rank || '',
        r.personName ?? (r.rank ? '' : r.profileName || ''),
        r.dob || '',
        r.age,
        r.heightCm,
        r.idealKg,
        r.plus10Kg,
        r.weightKg,
        overBeyondPlus10,
        pctOverIbw,
      ]
    })

    const totalIdealCount = history.filter(
      (r) => r.status === 'Ideal Range'
    ).length
    const totalOverCount = history.filter(
      (r) => r.status === 'Overweight'
    ).length

    const headerHtml = headers
      .map(
        (h) =>
          `<th style="font-weight:bold;background-color:#dcebfb;color:#0c2749;border:1px solid #94a3b8;padding:8px 10px;text-align:center;vertical-align:middle;white-space:normal;">${h.html}</th>`
      )
      .join('')

    const bodyHtml = rows
      .map(
        (row) =>
          `<tr>${row
            .map(
              (cell) =>
                `<td style="border:1px solid #cbd5e1;padding:5px 8px;text-align:center;vertical-align:middle;">${escapeHtml(cell)}</td>`
            )
            .join('')}</tr>`
      )
      .join('')

    const summaryHtml = `
      <tr>
        <td colspan="9"></td>
        <td style="font-weight:bold;color:#0c2749;padding:5px 8px;text-align:left;">Total ideal weight = ${totalIdealCount}</td>
        <td></td>
      </tr>
      <tr>
        <td colspan="9"></td>
        <td style="font-weight:bold;color:#dc2626;padding:5px 8px;text-align:left;">Total over weight = ${totalOverCount}</td>
        <td></td>
      </tr>
    `

    const html = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8" /><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Doctor Weight Chart</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1" cellspacing="0" cellpadding="0"><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}${summaryHtml}</tbody></table></body></html>`

    const blob = new Blob([html], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'doctor-weight-history.xls'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-3">
      {/* Check Counter Summary Hero */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-3.5 shadow-[0_8px_24px_rgba(12,62,118,0.10)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#094e96]">
              <Hash className="h-3 w-3" />
              Weight Check Counter
            </span>
            <h2 className="mt-1 text-base font-extrabold text-[#0c2749]">
              How Many Times Checked
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={exportExcel}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0b4d8c] disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
            >
              <Printer className="h-3 w-3" />
              Print
            </button>
          </div>
        </div>

        {/* 4 Check Stat Cards (2x2 on Phone, 4x1 on Tablet/Laptop) */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-[#074282] to-[#0f6ec4] p-3 text-white shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold text-sky-100">
              <span>Total Checked</span>
              <Hash className="h-3.5 w-3.5 text-sky-200" />
            </div>
            <div className="mt-0.5 text-2xl font-extrabold tabular-nums">
              {totalChecksCount}
            </div>
            <div className="text-[10px] font-medium text-sky-100/90">
              {totalChecksCount === 1 ? 'Time Recorded' : 'Times Recorded'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#cde4fb] bg-[#eef6ff] p-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#0d457d]">
              <span>Checked Today</span>
              <CalendarCheck2 className="h-3.5 w-3.5 text-[#0c5ca8]" />
            </div>
            <div className="mt-0.5 text-2xl font-extrabold text-[#0a2b52] tabular-nums">
              {checksToday}
            </div>
            <div className="text-[10px] font-semibold text-slate-500">
              Today&apos;s Check-ins
            </div>
          </div>

          <div className="rounded-2xl border border-[#c6ebd3] bg-[#eaf9ef] p-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#146534]">
              <span>Ideal Range Hits</span>
              <Award className="h-3.5 w-3.5 text-[#16a34a]" />
            </div>
            <div className="mt-0.5 text-2xl font-extrabold text-[#0e4a25] tabular-nums">
              {idealRangeHits}
            </div>
            <div className="text-[10px] font-semibold text-emerald-700/80">
              Out of {history.length} saved logs
            </div>
          </div>

          <div className="rounded-2xl border border-[#f2dec1] bg-[#fff7eb] p-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#78430b]">
              <span>Overall Change</span>
              {weightTrendDelta !== null && weightTrendDelta <= 0 ? (
                <TrendingDown className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
              )}
            </div>
            <div className="mt-0.5 text-xl font-extrabold text-[#4d2a05] tabular-nums">
              {weightTrendDelta === null
                ? '—'
                : `${weightTrendDelta > 0 ? '+' : ''}${formatWeight(weightTrendDelta, settings.unitSystem)}`}
            </div>
            <div className="text-[10px] font-semibold text-amber-800/80">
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
