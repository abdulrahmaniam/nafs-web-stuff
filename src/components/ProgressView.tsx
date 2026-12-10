import React, { useMemo } from 'react';
import { getSanctuaryTier, SANCTUARY_TIERS } from '../store/sanctuaryStore';
import { SanctuaryState } from '../types';
import { CourtyardSvg } from './SanctuaryArtwork';

interface ProgressViewProps {
  state: SanctuaryState;
}

export function ProgressView({ state }: ProgressViewProps) {
  const tierInfo = useMemo(() => getSanctuaryTier(state.points), [state.points]);

  const totalSessions =
    state.sessionCounts.panic + state.sessionCounts.urge + state.sessionCounts.excuse;

  const triggerCounts = useMemo(() => {
    const map: Record<string, number> = {};
    state.entries.forEach((entry) => {
      if (entry.trigger) {
        map[entry.trigger] = (map[entry.trigger] || 0) + 1;
      }
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [state.entries]);

  const completedActions = state.entries.filter(
    (e) => e.category === 'action-plan' && e.completed
  ).length;
  const totalActions = state.entries.filter((e) => e.category === 'action-plan').length;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-nw-on-surface">Progress</h1>
        <p className="font-body text-body-md text-nw-on-surface-variant">
          Every pause and honest reflection strengthens your sanctuary—never perfectionism.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Sanctuary Courtyard Progression */}
        <section className="lg:col-span-7 bg-nw-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-label text-label-sm text-nw-primary">
                Tier {tierInfo.tier} · {tierInfo.name}
              </span>
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Sanctuary growth
              </h2>
            </div>
            <span className="font-label text-label-sm text-nw-on-surface-variant tabular-nums">
              {state.points} pts total
            </span>
          </div>

          <div className="w-full rounded-xl bg-nw-surface-low py-4 flex items-center justify-center">
            <CourtyardSvg tier={tierInfo.tier} className="w-full max-w-[260px] h-28 text-nw-primary" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-label-sm">
              <span className="text-nw-on-surface-variant">
                {tierInfo.nextName
                  ? `${tierInfo.pointsRemaining} pts to Tier ${tierInfo.tier + 1} (${tierInfo.nextName})`
                  : 'Oasis tier unlocked'}
              </span>
              <span className="text-nw-primary tabular-nums">{tierInfo.progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-nw-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-nw-primary transition-all duration-300"
                style={{ width: `${tierInfo.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Tier Roadmap */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {SANCTUARY_TIERS.map((t) => {
              const unlocked = state.points >= t.minPoints;
              return (
                <div
                  key={t.tier}
                  className={`rounded-xl p-2 text-center flex flex-col gap-0.5 ${
                    unlocked
                      ? 'bg-nw-primary-container/50 text-nw-on-primary-container'
                      : 'bg-nw-surface-low text-nw-on-surface-variant'
                  }`}
                >
                  <span className="font-label text-label-sm tabular-nums">T{t.tier}</span>
                  <span className="font-label text-[11px] truncate">{t.name}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Key Counts & Patterns */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Summary Grid */}
          <section className="grid grid-cols-2 gap-3">
            <div className="bg-nw-surface rounded-2xl p-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                Steady streak
              </span>
              <span className="font-headline text-headline-lg text-nw-primary tabular-nums">
                {state.streakDays} days
              </span>
            </div>
            <div className="bg-nw-surface rounded-2xl p-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                Tool pauses
              </span>
              <span className="font-headline text-headline-lg text-nw-on-surface tabular-nums">
                {totalSessions}
              </span>
            </div>
          </section>

          {/* Tool Breakdown */}
          <section className="bg-nw-surface rounded-2xl p-4 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-nw-on-surface">
              Moments navigated
            </h2>
            <div className="divide-y divide-nw-outline-variant">
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-body text-body-md text-nw-on-surface">
                  Panic Attack breathing &amp; grounding
                </span>
                <span className="font-label text-label-sm text-nw-primary tabular-nums">
                  {state.sessionCounts.panic}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-body text-body-md text-nw-on-surface">
                  Urge Button pauses
                </span>
                <span className="font-label text-label-sm text-nw-primary tabular-nums">
                  {state.sessionCounts.urge}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-body text-body-md text-nw-on-surface">
                  Excuse Button reframes
                </span>
                <span className="font-label text-label-sm text-nw-primary tabular-nums">
                  {state.sessionCounts.excuse}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-body text-body-md text-nw-on-surface">
                  Action Plan steps completed
                </span>
                <span className="font-label text-label-sm text-nw-primary tabular-nums">
                  {completedActions} / {totalActions}
                </span>
              </div>
            </div>
          </section>

          {/* Gentle Trigger Patterns */}
          <section className="bg-nw-surface rounded-2xl p-4 flex flex-col gap-2">
            <h2 className="font-headline text-headline-md text-nw-on-surface">Noticed triggers</h2>
            {triggerCounts.length === 0 ? (
              <p className="font-body text-body-md text-nw-on-surface-variant">
                Log pauses with the Urge Button to gently spot your patterns.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {triggerCounts.map(([trigger, count]) => (
                  <div
                    key={trigger}
                    className="flex items-center justify-between py-1 text-body-md"
                  >
                    <span className="text-nw-on-surface">{trigger}</span>
                    <span className="font-label text-label-sm text-nw-on-surface-variant tabular-nums">
                      {count} {count === 1 ? 'time' : 'times'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
