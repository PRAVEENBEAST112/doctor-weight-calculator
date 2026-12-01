import React from 'react'
import {
  Activity,
  Bell,
  BarChart3,
  ClipboardList,
  Gauge,
  Scale,
  Stethoscope,
} from 'lucide-react'
import { ActiveTab } from '../types'

interface HeaderProps {
  activeTab: ActiveTab
  activeSubFocus: 'calculator' | 'bmi' | 'status'
  totalChecksCount: number
  hasUnreadNotification: boolean
  subtitle: string
  onSelectTab: (tab: ActiveTab) => void
  onSelectSubFocus: (focus: 'calculator' | 'bmi' | 'status') => void
}

export default function Header({
  activeTab,
  activeSubFocus,
  totalChecksCount,
  hasUnreadNotification,
  subtitle,
  onSelectTab,
  onSelectSubFocus,
}: HeaderProps) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-b from-[#05356c] via-[#0a5ba6] to-[#1780cc] text-white shadow-lg">
      {/* Horizon glow & decorative medical/fitness wave backdrop */}
      <div
        className="pointer-events-none absolute right-6 top-7 h-20 w-40 rounded-full opacity-55 blur-xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,212,112,0.85) 0%, rgba(255,167,69,0.28) 55%, rgba(10,91,166,0) 80%)',
        }}
      />

      {/* Subtle horizon wave SVG */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 w-full opacity-35"
        viewBox="0 0 800 90"
        preserveAspectRatio="none"
      >
        <path
          d="M0,62 C210,95 430,18 800,45 L800,90 L0,90 Z"
          fill="#032952"
        />
        <path
          d="M0,74 C260,38 540,86 800,56 L800,90 L0,90 Z"
          fill="#dff0fc"
          fillOpacity="0.35"
        />
      </svg>

      <div className="relative z-10 px-3.5 pb-3.5 pt-2">
        {/* Top Title Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectTab('chart')
            }}
            title="Open Digital Doctor Weight Chart"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
          >
            <Stethoscope className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-2">
            {/* Heartbeat ECG Shield Emblem */}
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/30 to-sky-500/30 ring-2 ring-white/80 shadow-md backdrop-blur-sm">
              <svg
                viewBox="0 0 36 34"
                className="animate-heartbeat h-6 w-6 text-white drop-shadow"
                fill="none"
              >
                <path
                  d="M18 31.2C18 31.2 4 22.3 4 11.6C4 6.8 7.8 3 12.4 3C15.1 3 17.1 4.4 18 6.2C18.9 4.4 20.9 3 23.6 3C28.2 3 32 6.8 32 11.6C32 22.3 18 31.2 18 31.2Z"
                  fill="rgba(16,185,235,0.45)"
                  stroke="white"
                  strokeWidth="2.3"
                />
                <path
                  d="M7.5 16.5H12.5L14.8 11.2L18.2 21.8L20.8 14.5L22.5 16.5H28.5"
                  stroke="white"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="min-w-0 text-left">
              <h1 className="truncate text-[15px] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
                DOCTOR WEIGHT Calculator
              </h1>
              <p className="truncate text-[10px] font-medium text-sky-100/95">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Check-count notification shortcut to History */}
          <button
            type="button"
            onClick={() => onSelectTab('history')}
            title={`Checked ${totalChecksCount} times — View History`}
            className="relative flex h-9 shrink-0 items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-2 text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
          >
            <Bell className="h-3.5 w-3.5 text-sky-100" />
            {totalChecksCount > 0 && (
              <span className="text-[11px] font-bold tabular-nums">{totalChecksCount}</span>
            )}
            {hasUnreadNotification && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500 ring-1 ring-white" />
              </span>
            )}
          </button>
        </div>

        {/* 4 Quick Feature Pills matching reference banner */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => {
              onSelectTab('home')
              onSelectSubFocus('calculator')
            }}
            className={`group flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition ${
              activeTab === 'home' && activeSubFocus === 'calculator'
                ? 'bg-white/22 ring-1 ring-white/60 shadow-sm'
                : 'bg-white/10 hover:bg-white/16'
            }`}
          >
            <div className="flex h-8 w-10 items-center justify-center rounded-lg border border-sky-200/50 bg-gradient-to-b from-sky-400/50 to-blue-700/60 shadow-inner">
              <Scale className="h-4 w-4 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-white/95">
              Ideal Weight
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('home')
              onSelectSubFocus('bmi')
            }}
            className={`group flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition ${
              activeTab === 'home' && activeSubFocus === 'bmi'
                ? 'bg-white/22 ring-1 ring-white/60 shadow-sm'
                : 'bg-white/10 hover:bg-white/16'
            }`}
          >
            <div className="flex h-8 w-10 items-center justify-center rounded-lg border border-sky-200/50 bg-gradient-to-b from-sky-400/50 to-blue-700/60 shadow-inner">
              <Gauge className="h-4 w-4 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-white/95">
              BMI
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('home')
              onSelectSubFocus('status')
            }}
            className={`group flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition ${
              activeTab === 'home' && activeSubFocus === 'status'
                ? 'bg-white/22 ring-1 ring-white/60 shadow-sm'
                : 'bg-white/10 hover:bg-white/16'
            }`}
          >
            <div className="flex h-8 w-10 items-center justify-center rounded-lg border border-sky-200/50 bg-gradient-to-b from-sky-400/50 to-blue-700/60 shadow-inner">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-white/95">
              Weight Status
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('history')}
            className={`group flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition ${
              activeTab === 'history'
                ? 'bg-white/22 ring-1 ring-white/60 shadow-sm'
                : 'bg-white/10 hover:bg-white/16'
            }`}
          >
            <div className="relative flex h-8 w-10 items-center justify-center rounded-lg border border-sky-200/50 bg-gradient-to-b from-sky-400/50 to-blue-700/60 shadow-inner">
              <ClipboardList className="h-4 w-4 text-white" />
              {totalChecksCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 rounded-full bg-amber-400 px-1.5 text-[9px] font-extrabold text-slate-900 shadow">
                  {totalChecksCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold text-white/95">
              History
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
