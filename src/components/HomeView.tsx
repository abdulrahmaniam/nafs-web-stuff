import React, { useMemo, useState } from 'react';
import { AYAHS, getSanctuaryTier, NAFS_DUAS } from '../store/sanctuaryStore';
import { ActiveTool, SanctuaryState, TabId } from '../types';
import { CourtyardSvg } from './SanctuaryArtwork';

interface HomeViewProps {
  state: SanctuaryState;
  onOpenTool: (tool: ActiveTool, initialStep?: number) => void;
  onNavigateTab: (tab: TabId) => void;
  onToggleWeekDay: (index: number) => void;
  onToggleTodaysFocus: () => void;
  onDismissPaused: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Peaceful morning';
  if (hour >= 12 && hour < 17) return 'Peaceful afternoon';
  if (hour >= 17 && hour < 20) return 'Peaceful evening';
  return 'Peaceful night';
}

export function HomeView({
  state,
  onOpenTool,
  onNavigateTab,
  onToggleWeekDay,
  onToggleTodaysFocus,
  onDismissPaused,
}: HomeViewProps) {
  const [showDuaModal, setShowDuaModal] = useState(false);
  const [ayahIndex, setAyahIndex] = useState(0);
  const [duaIndex, setDuaIndex] = useState(0);

  const tierInfo = useMemo(() => getSanctuaryTier(state.points), [state.points]);
  const latestReflection = state.entries[0] ?? null;
  const currentAyah = AYAHS[ayahIndex % AYAHS.length];
  const currentDua = NAFS_DUAS[duaIndex % NAFS_DUAS.length];

  return (
    <div className="flex flex-col gap-5">
      {/* Top Header: Greeting + Compact Inline Stats */}
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="inline-flex items-center gap-2 rounded-full bg-nw-surface-low text-nw-on-surface px-3 py-1.5 min-h-[36px] hover:bg-nw-surface-container transition-colors"
          >
            <svg
              className="w-4 h-4 text-nw-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <span className="font-label text-label-sm whitespace-nowrap">
              {getTimeGreeting()}, {state.userName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('progress')}
            className="font-label text-label-sm text-nw-primary tabular-nums whitespace-nowrap hover:underline min-h-[36px] inline-flex items-center"
          >
            {state.streakDays}d · {state.points} pts
          </button>
        </div>

        {/* Immediate 1-Tap Quick Tools right in thumb reach */}
        <section aria-label="Quick tools" className="grid grid-cols-3 gap-2.5 items-stretch">
          <button
            type="button"
            onClick={() => onOpenTool('panic', 1)}
            className="h-full min-h-[96px] bg-nw-primary text-nw-on-primary rounded-2xl p-3.5 flex flex-col items-start justify-between gap-2 text-left hover:opacity-95 active:scale-[0.98] transition-all"
          >
            <svg
              className="w-5 h-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <div className="flex flex-col">
              <span className="font-title text-title-sm">Panic</span>
              <span className="font-label text-label-sm opacity-85">Breathe now</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTool('urge', 1)}
            className="h-full min-h-[96px] bg-nw-surface-container text-nw-on-surface rounded-2xl p-3.5 flex flex-col items-start justify-between gap-2 text-left hover:bg-nw-surface-high active:scale-[0.98] transition-all"
          >
            <svg
              className="w-5 h-5 text-nw-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v18M5 10l7-7 7 7" />
            </svg>
            <div className="flex flex-col">
              <span className="font-title text-title-sm">Urge</span>
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                Pause &amp; log
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTool('excuse', 1)}
            className="h-full min-h-[96px] bg-nw-surface-container text-nw-on-surface rounded-2xl p-3.5 flex flex-col items-start justify-between gap-2 text-left hover:bg-nw-surface-high active:scale-[0.98] transition-all"
          >
            <svg
              className="w-5 h-5 text-nw-primary shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h16M4 6h10M4 18h12" />
            </svg>
            <div className="flex flex-col">
              <span className="font-title text-title-sm">Excuse</span>
              <span className="font-label text-label-sm text-nw-on-surface-variant">Reframe</span>
            </div>
          </button>
        </section>
      </header>

      {/* Slim Paused Session Banner */}
      {state.pausedSession && (
        <div className="bg-nw-surface-low rounded-[28px] px-4 py-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenTool(state.pausedSession!.tool, state.pausedSession!.step)}
            className="flex-1 flex items-center justify-between gap-3 text-left min-h-[36px] hover:opacity-80"
          >
            <span className="font-label text-label-sm text-nw-on-surface truncate">
              {state.pausedSession.label}
            </span>
            <span className="font-label text-label-sm text-nw-primary whitespace-nowrap shrink-0">
              Continue
            </span>
          </button>
          <button
            type="button"
            onClick={onDismissPaused}
            aria-label="Dismiss paused session"
            className="w-7 h-7 rounded-full flex items-center justify-center text-nw-on-surface-variant hover:bg-nw-surface-container shrink-0"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Main Content Grid: Single column on mobile, balanced 2-column on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left/Primary Column: Unified Sanctuary Courtyard + 7-Day Rhythm Card */}
        <section className="lg:col-span-7 bg-nw-surface rounded-2xl p-4 md:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-nw-primary">
                Tier {tierInfo.tier} · {tierInfo.name}
              </span>
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Sanctuary courtyard
              </h2>
            </div>
            <span className="font-label text-label-sm text-nw-on-surface-variant tabular-nums">
              {tierInfo.nextName
                ? `${tierInfo.pointsRemaining} pts to ${tierInfo.nextName}`
                : 'Sanctuary complete'}
            </span>
          </div>

          {/* Hand-drawn single-accent line-art SVG courtyard */}
          <div className="w-full rounded-xl bg-nw-surface-low py-3 md:py-5 flex items-center justify-center">
            <CourtyardSvg
              tier={tierInfo.tier}
              className="w-full max-w-[260px] h-28 text-nw-primary"
            />
          </div>

          <div className="w-full h-1.5 rounded-full bg-nw-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-nw-primary transition-all duration-300"
              style={{ width: `${tierInfo.progressPercent}%` }}
            />
          </div>

          {/* 7-Day Week Strip integrated cleanly */}
          <div className="flex items-center justify-between pt-1">
            {state.weekRhythm.map((day, idx) => (
              <button
                key={`${day.fullLabel}-${idx}`}
                type="button"
                onClick={() => onToggleWeekDay(idx)}
                aria-label={`${day.fullLabel}: ${day.checked ? 'checked in' : 'not checked in'}`}
                className="flex flex-col items-center gap-1.5 min-w-[36px] min-h-[44px] justify-center group"
              >
                <span
                  className={`font-label text-label-sm ${
                    day.isToday ? 'text-nw-primary' : 'text-nw-on-surface-variant'
                  }`}
                >
                  {day.label}
                </span>
                <span
                  className={`w-5 h-5 rounded-full transition-transform group-active:scale-90 ${
                    day.checked
                      ? 'bg-nw-primary'
                      : day.isToday
                        ? 'border-2 border-nw-primary bg-nw-surface-low'
                        : 'bg-nw-surface-container hover:bg-nw-surface-high'
                  }`}
                />
              </button>
            ))}
          </div>
        </section>

        {/* Right/Secondary Column: Ayah + Today's Focus & Latest Reflection */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          {/* Ayah Section (Airy, borderless) */}
          <section className="px-1 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setAyahIndex((i) => (i + 1) % AYAHS.length)}
                title="Show another verse"
                className="font-label text-label-sm text-nw-primary hover:underline min-h-[36px] inline-flex items-center"
              >
                {currentAyah.reference}
              </button>
              <button
                type="button"
                onClick={() => setShowDuaModal(true)}
                className="inline-flex items-center gap-1 text-nw-primary hover:underline min-h-[36px]"
              >
                <span className="font-label text-label-sm">Make du&apos;a for the nafs</span>
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-arabic-ayah text-nw-on-surface text-right"
            >
              {currentAyah.arabic}
            </p>
            <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
              {currentAyah.translation}
            </p>
          </section>

          {/* Today's Focus & Latest Reflection (Clean divider list) */}
          <section className="bg-nw-surface rounded-2xl divide-y divide-nw-outline-variant">
            <button
              type="button"
              onClick={onToggleTodaysFocus}
              className="w-full p-4 flex items-center gap-3 text-left hover:bg-nw-surface-low rounded-t-2xl transition-colors"
            >
              <span
                className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                  state.todaysFocusDone
                    ? 'bg-nw-primary border-nw-primary text-nw-on-primary'
                    : 'border-nw-primary'
                }`}
              >
                {state.todaysFocusDone && (
                  <svg
                    className="w-3 h-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-nw-on-surface-variant">
                  Today&apos;s focus
                </span>
                <p
                  className={`font-body text-body-md ${
                    state.todaysFocusDone
                      ? 'line-through text-nw-on-surface-variant'
                      : 'text-nw-on-surface'
                  }`}
                >
                  {state.todaysFocus}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('diary')}
              className="w-full p-4 flex flex-col gap-1 text-left hover:bg-nw-surface-low rounded-b-2xl transition-colors"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-label text-label-sm text-nw-on-surface-variant">
                  Latest reflection
                </span>
                <span className="font-label text-label-sm text-nw-on-surface-variant">
                  {latestReflection ? latestReflection.dateLabel : 'Today'}
                </span>
              </div>
              <p className="font-body text-body-md text-nw-on-surface text-pretty">
                {latestReflection
                  ? `${latestReflection.title} — ${latestReflection.body}`
                  : 'Tap to write your first quiet reflection in Diary.'}
              </p>
            </button>
          </section>
        </div>
      </div>

      {/* Du'a Modal (Sahih Muslim 2722 & Sunan Abi Dawud) */}
      {showDuaModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nw-on-surface/45 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Du'a for the nafs"
        >
          <div className="w-full max-w-sm bg-nw-surface border border-nw-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDuaIndex((i) => (i + 1) % NAFS_DUAS.length)}
                className="font-label text-label-sm text-nw-primary hover:underline"
              >
                {currentDua.reference}
              </button>
              <button
                type="button"
                onClick={() => setShowDuaModal(false)}
                aria-label="Close du'a modal"
                className="w-10 h-10 rounded-full flex items-center justify-center text-nw-on-surface-variant hover:bg-nw-surface-low"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-arabic-ayah text-nw-on-surface text-right"
            >
              {currentDua.arabic}
            </p>
            <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
              {currentDua.translation}
            </p>
            <button
              type="button"
              onClick={() => setShowDuaModal(false)}
              className="w-full rounded-[28px] bg-nw-primary text-nw-on-primary py-3 min-h-[48px] hover:opacity-90 transition-opacity"
            >
              <span className="font-label text-label-lg">Ameen</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
