import React, { useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  Palette,
  Search,
  Sparkles,
  Table2,
} from 'lucide-react'
import {
  AGE_GROUPS,
  DOCTOR_WEIGHT_CHART,
  formatHeight,
  formatWeightNumber,
} from '../data/doctorWeightChart'
import {
  AgeGroupId,
  AppSettings,
  WeightCalculationResult,
} from '../types'

interface DigitalChartViewProps {
  result: WeightCalculationResult
  settings: AppSettings
  onUpdateSettings: (partial: Partial<AppSettings>) => void
  onApplyCellToCalculator: (ageMidpoint: number, heightCm: number) => void
}

export default function DigitalChartView({
  result,
  settings,
  onUpdateSettings,
  onApplyCellToCalculator,
}: DigitalChartViewProps) {
  const [selectedAgeFilter, setSelectedAgeFilter] = useState<'ALL' | AgeGroupId>('ALL')
  const [heightSearch, setHeightSearch] = useState<string>('')
  const [selectedCellInfo, setSelectedCellInfo] = useState<{
    heightCm: number
    ageGroup: AgeGroupId
    ageLabel: string
    ageMid: number
    ideal: number
    plus10: number
  } | null>(null)

  const isClassic = settings.chartStyle === 'classic'
  const isImperial = settings.unitSystem === 'imperial'
  const unitLabel = isImperial ? 'lbs' : 'kg'

  const visibleAgeGroups =
    selectedAgeFilter === 'ALL'
      ? AGE_GROUPS
      : AGE_GROUPS.filter((g) => g.id === selectedAgeFilter)

  const filteredRows = DOCTOR_WEIGHT_CHART.filter((row) => {
    if (!heightSearch.trim()) return true
    return String(row.heightCm).includes(heightSearch.trim())
  })

  return (
    <div className="space-y-4">
      {/* Top Digital Chart Controls & Active User Match */}
      <section className="rounded-3xl border border-white/90 bg-white/95 p-4 shadow-[0_10px_30px_rgba(12,62,118,0.10)] sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#094e96]">
              <Table2 className="h-3.5 w-3.5" />
              Official Clinic Reference
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#0c2749] sm:text-xl">
              Digital Doctor Weight Chart
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Exact digital chart for Heights 156–190 cm across all 8 Age Brackets (Ideal &amp; +10% Weight in {unitLabel}). Tap any cell to calculate.
            </p>
          </div>

          {/* Toggle Classic Laminated Wall Chart Colors vs Clean Clinical */}
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                chartStyle: isClassic ? 'modern' : 'classic',
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              isClassic
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-sky-200 bg-sky-50 text-[#0a4f94]'
            }`}
          >
            <Palette className="h-4 w-4" />
            {isClassic ? 'Classic Doctor Chart Colors' : 'Clean Clinical Theme'}
          </button>
        </div>

        {/* Highlighted User Match Banner */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-sky-50 to-indigo-50 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#0c2e54]">
            <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Your Highlighted Chart Cell:{' '}
              <strong className="text-[#095099]">
                {formatHeight(result.matchedHeightCm, settings.unitSystem)}
              </strong>{' '}
              ×{' '}
              <strong className="text-[#095099]">
                Age {result.ageGroupLabel}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 font-extrabold tabular-nums">
            <span className="text-emerald-700">
              Ideal: {formatWeightNumber(result.idealWeightKg, settings.unitSystem)} {unitLabel}
            </span>
            <span className="text-amber-700">
              +10%: {formatWeightNumber(result.plus10WeightKg, settings.unitSystem)} {unitLabel}
            </span>
          </div>
        </div>

        {/* Filter Bar: Height Search + Age Group Focus Pills */}
        <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter height (e.g. 176)..."
              value={heightSearch}
              onChange={(e) => setHeightSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-sky-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedAgeFilter('ALL')}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                selectedAgeFilter === 'ALL'
                  ? 'bg-[#0a5ba6] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Ages
            </button>
            {AGE_GROUPS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedAgeFilter(grp.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                  selectedAgeFilter === grp.id
                    ? 'bg-[#0a5ba6] text-white'
                    : grp.id === result.ageGroup
                      ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Cell Action Drawer */}
        {selectedCellInfo && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-300 bg-[#eef7ff] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#0c2d52]">
              <CheckCircle2 className="h-4 w-4 text-[#0a5ba6]" />
              <span>
                Selected: <strong>{selectedCellInfo.heightCm} cm</strong> | Age{' '}
                <strong>{selectedCellInfo.ageLabel} yrs</strong> → Ideal:{' '}
                <strong className="text-emerald-700">
                  {formatWeightNumber(selectedCellInfo.ideal, settings.unitSystem)} {unitLabel}
                </strong>
                , +10%:{' '}
                <strong className="text-amber-800">
                  {formatWeightNumber(selectedCellInfo.plus10, settings.unitSystem)} {unitLabel}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onApplyCellToCalculator(
                  selectedCellInfo.ageMid,
                  selectedCellInfo.heightCm
                )
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#0a5ba6] px-3 py-1 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#07447d]"
            >
              Use in Calculator
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Full Digital Matrix Table */}
      <section className="overflow-hidden rounded-3xl border-2 border-[#1c88c9]/40 bg-white shadow-[0_12px_32px_rgba(12,62,118,0.12)]">
        <div className="bg-gradient-to-r from-[#073a73] via-[#0b5ba7] to-[#0f74c7] px-4 py-2.5 text-center text-white">
          <h3 className="text-sm font-extrabold tracking-widest uppercase sm:text-base">
            DOCTOR WEIGHT CHART — AGE IN YEARS ({unitLabel.toUpperCase()})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table
            className={`w-full border-collapse text-center tabular-nums ${
              settings.largeTextChart ? 'text-sm' : 'text-xs'
            }`}
          >
            <thead>
              {/* Age Group Header Row */}
              <tr
                className={
                  isClassic
                    ? 'bg-[#ebd15e] text-[#1e293b]'
                    : 'bg-[#e3effb] text-[#0c2d52]'
                }
              >
                <th
                  rowSpan={2}
                  className={`sticky left-0 z-20 border-b border-r border-slate-300 px-3 py-2.5 text-left font-extrabold ${
                    isClassic ? 'bg-[#d8e2ea]' : 'bg-[#d4e7fa]'
                  }`}
                >
                  <div>Height</div>
                  <div className="text-[10px] font-semibold opacity-80">
                    in {isImperial ? 'ft / cm' : 'Cms'}
                  </div>
                </th>
                {visibleAgeGroups.map((grp) => {
                  const isUserCol = grp.id === result.ageGroup
                  return (
                    <th
                      key={grp.id}
                      colSpan={2}
                      className={`border-b border-r border-slate-300 px-2 py-2 font-extrabold whitespace-nowrap ${
                        isUserCol
                          ? 'bg-[#0a5ba6] text-white'
                          : ''
                      }`}
                    >
                      {grp.label}
                    </th>
                  )
                })}
              </tr>

              {/* Ideal / >10% Subheader Row */}
              <tr
                className={
                  isClassic
                    ? 'bg-[#f5dec9] text-[#292524]'
                    : 'bg-[#f1f7fd] text-slate-700'
                }
              >
                {visibleAgeGroups.map((grp) => {
                  const isUserCol = grp.id === result.ageGroup
                  return (
                    <React.Fragment key={`${grp.id}-sub`}>
                      <th
                        className={`border-b border-r border-slate-300 px-2 py-1.5 text-[11px] font-extrabold ${
                          isUserCol ? 'bg-sky-100 text-[#073e78]' : ''
                        }`}
                      >
                        Ideal
                      </th>
                      <th
                        className={`border-b border-r border-slate-300 px-2 py-1.5 text-[11px] font-extrabold ${
                          isUserCol ? 'bg-amber-100 text-amber-900' : ''
                        }`}
                      >
                        &gt;10%
                      </th>
                    </React.Fragment>
                  )
                })}
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((row, rIdx) => {
                const isUserRow = row.heightCm === result.matchedHeightCm
                const rowBgStyle = isClassic
                  ? { backgroundColor: row.bandColor }
                  : undefined
                const modernStripeClass = !isClassic
                  ? rIdx % 2 === 0
                    ? 'bg-white'
                    : 'bg-[#f7fbff]'
                  : ''

                return (
                  <tr
                    key={row.heightCm}
                    style={rowBgStyle}
                    className={`transition ${modernStripeClass} ${
                      isUserRow ? 'ring-2 ring-inset ring-[#0a5ba6]' : ''
                    }`}
                  >
                    {/* Sticky Height Column */}
                    <td
                      style={rowBgStyle}
                      className={`sticky left-0 z-10 border-b border-r border-slate-300/90 px-3 py-2 text-left font-extrabold whitespace-nowrap ${
                        !isClassic
                          ? isUserRow
                            ? 'bg-[#0a5ba6] text-white'
                            : rIdx % 2 === 0
                              ? 'bg-slate-50 text-[#0c2749]'
                              : 'bg-[#edf5fc] text-[#0c2749]'
                          : isUserRow
                            ? 'font-black text-[#062346] underline'
                            : 'text-slate-900'
                      }`}
                    >
                      {isImperial
                        ? `${formatHeight(row.heightCm, 'imperial')} (${row.heightCm})`
                        : row.heightCm}
                    </td>

                    {visibleAgeGroups.map((grp) => {
                      const cell = row.values[grp.id]
                      const isExactMatch =
                        isUserRow && grp.id === result.ageGroup
                      const isUserCol = grp.id === result.ageGroup
                      const ageMid =
                        grp.id === '48+'
                          ? 50
                          : Math.round((grp.minAge + grp.maxAge) / 2)

                      return (
                        <React.Fragment key={`${row.heightCm}-${grp.id}`}>
                          <td
                            onClick={() =>
                              setSelectedCellInfo({
                                heightCm: row.heightCm,
                                ageGroup: grp.id,
                                ageLabel: grp.label,
                                ageMid,
                                ideal: cell.ideal,
                                plus10: cell.plus10,
                              })
                            }
                            className={`cursor-pointer border-b border-r border-slate-300/80 px-2 py-2 font-bold transition hover:brightness-95 ${
                              isExactMatch
                                ? '!bg-emerald-600 font-extrabold text-white shadow-inner'
                                : !isClassic && isUserCol
                                  ? 'bg-sky-50/90 text-[#08396e]'
                                  : 'text-slate-900'
                            }`}
                          >
                            {formatWeightNumber(cell.ideal, settings.unitSystem)}
                          </td>
                          <td
                            onClick={() =>
                              setSelectedCellInfo({
                                heightCm: row.heightCm,
                                ageGroup: grp.id,
                                ageLabel: grp.label,
                                ageMid,
                                ideal: cell.ideal,
                                plus10: cell.plus10,
                              })
                            }
                            className={`cursor-pointer border-b border-r border-slate-300/80 px-2 py-2 font-semibold transition hover:brightness-95 ${
                              isExactMatch
                                ? '!bg-amber-500 font-extrabold text-white shadow-inner'
                                : !isClassic && isUserCol
                                  ? 'bg-amber-50/80 text-amber-950'
                                  : 'text-slate-800'
                            }`}
                          >
                            {formatWeightNumber(cell.plus10, settings.unitSystem)}
                          </td>
                        </React.Fragment>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
