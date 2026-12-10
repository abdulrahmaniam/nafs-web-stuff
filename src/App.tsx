import React, { useEffect, useState } from 'react';
import { DiaryView } from './components/DiaryView';
import { ExcuseTool } from './components/ExcuseTool';
import { HomeView } from './components/HomeView';
import { OnboardingView } from './components/OnboardingView';
import { PanicAttackTool } from './components/PanicAttackTool';
import { ProgressView } from './components/ProgressView';
import { SanctuaryEmblemSvg } from './components/SanctuaryArtwork';
import { SettingsView } from './components/SettingsView';
import { ToolsView } from './components/ToolsView';
import { UrgeTool } from './components/UrgeTool';
import {
  BREATHING_PRESETS,
  formatShortDate,
  INITIAL_STATE,
  loadSanctuaryState,
  saveSanctuaryState,
} from './store/sanctuaryStore';
import {
  ActiveTool,
  BreathingPace,
  BreathingPatternId,
  DiaryEntry,
  SanctuaryState,
  TabId,
} from './types';

export default function App() {
  const [state, setState] = useState<SanctuaryState>(() => loadSanctuaryState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeTool, setActiveTool] = useState<ActiveTool>(null);
  const [toolInitialStep, setToolInitialStep] = useState<number>(1);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Persist every state change to localStorage
  useEffect(() => {
    saveSanctuaryState(state);
  }, [state]);

  const openTool = (tool: ActiveTool, initialStep = 1) => {
    setToolInitialStep(initialStep);
    setActiveTool(tool);
  };

  const handleCompleteOnboarding = (payload: {
    userName: string;
    userEmail: string;
    intention: string;
    todaysFocus: string;
    pattern: BreathingPatternId;
  }) => {
    const preset = BREATHING_PRESETS[payload.pattern];
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      userName: payload.userName,
      userEmail: payload.userEmail,
      intention: payload.intention,
      todaysFocus: payload.todaysFocus,
      breathingPace: {
        pattern: payload.pattern,
        inhale: preset.inhale,
        hold: preset.hold,
        exhale: preset.exhale,
        holdAfterExhale: preset.holdAfterExhale,
      },
    }));
  };

  const handleSkipOnboarding = () => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
    }));
  };

  const handleAddEntry = (entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>) => {
    const now = new Date();
    const newEntry: DiaryEntry = {
      ...entry,
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now.toISOString(),
      dateLabel: formatShortDate(now),
    };
    setState((prev) => ({
      ...prev,
      entries: [newEntry, ...prev.entries],
    }));
  };

  const handleToggleWeekDay = (index: number) => {
    setState((prev) => {
      const target = prev.weekRhythm[index];
      if (!target) return prev;
      const becomingChecked = !target.checked;
      const updatedWeek = prev.weekRhythm.map((day, idx) =>
        idx === index ? { ...day, checked: becomingChecked } : day
      );
      return {
        ...prev,
        weekRhythm: updatedWeek,
        points: Math.max(0, prev.points + (becomingChecked ? 15 : -15)),
      };
    });
  };

  const handleToggleTodaysFocus = () => {
    setState((prev) => ({
      ...prev,
      todaysFocusDone: !prev.todaysFocusDone,
      points: Math.max(0, prev.points + (!prev.todaysFocusDone ? 10 : -10)),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nafs-warrior-sanctuary-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as Partial<SanctuaryState>;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.entries)) {
        return false;
      }
      setState({
        ...INITIAL_STATE,
        ...parsed,
        hasCompletedOnboarding: true,
      });
      return true;
    } catch {
      return false;
    }
  };

  // Show Onboarding if not completed
  if (!state.hasCompletedOnboarding) {
    return (
      <OnboardingView
        initialName={state.userName}
        initialIntention={state.intention}
        initialFocus={state.todaysFocus}
        initialPattern={state.breathingPace.pattern}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  // Fullscreen Tool Overlays
  if (activeTool === 'panic') {
    return (
      <PanicAttackTool
        initialStep={toolInitialStep}
        initialPace={state.breathingPace}
        onUpdatePace={(pace: BreathingPace) =>
          setState((prev) => ({ ...prev, breathingPace: pace }))
        }
        onPauseAndClose={(step, label) => {
          setState((prev) => ({
            ...prev,
            pausedSession: { tool: 'panic', step, label },
          }));
          setActiveTool(null);
        }}
        onComplete={({ drawingEntry, note }) => {
          const now = new Date();
          const addedEntries: DiaryEntry[] = [];
          if (drawingEntry) {
            addedEntries.push({
              ...drawingEntry,
              id: `entry-${Date.now()}-draw`,
              createdAt: now.toISOString(),
              dateLabel: formatShortDate(now),
            });
          } else if (note) {
            addedEntries.push({
              id: `entry-${Date.now()}-calm`,
              category: 'urges',
              title: 'Panic Attack calm return',
              body: note,
              createdAt: now.toISOString(),
              dateLabel: formatShortDate(now),
            });
          }

          setState((prev) => ({
            ...prev,
            points: prev.points + 25,
            pausedSession: null,
            sessionCounts: {
              ...prev.sessionCounts,
              panic: prev.sessionCounts.panic + 1,
            },
            entries: [...addedEntries, ...prev.entries],
          }));
          setActiveTool(null);
        }}
      />
    );
  }

  if (activeTool === 'urge') {
    return (
      <UrgeTool
        onClose={() => setActiveTool(null)}
        onComplete={({ urgeEntry, actionPlanEntry }) => {
          const now = new Date();
          const newItems: DiaryEntry[] = [
            {
              ...urgeEntry,
              id: `entry-${Date.now()}-urge`,
              createdAt: now.toISOString(),
              dateLabel: formatShortDate(now),
            },
          ];
          if (actionPlanEntry) {
            newItems.push({
              ...actionPlanEntry,
              id: `entry-${Date.now()}-act`,
              createdAt: now.toISOString(),
              dateLabel: formatShortDate(now),
            });
          }

          setState((prev) => ({
            ...prev,
            points: prev.points + 20,
            sessionCounts: {
              ...prev.sessionCounts,
              urge: prev.sessionCounts.urge + 1,
            },
            entries: [...newItems, ...prev.entries],
          }));
          setActiveTool(null);
        }}
      />
    );
  }

  if (activeTool === 'excuse') {
    return (
      <ExcuseTool
        onClose={() => setActiveTool(null)}
        onComplete={(excuseEntry) => {
          const now = new Date();
          const created: DiaryEntry = {
            ...excuseEntry,
            id: `entry-${Date.now()}-excuse`,
            createdAt: now.toISOString(),
            dateLabel: formatShortDate(now),
          };
          setState((prev) => ({
            ...prev,
            points: prev.points + 20,
            sessionCounts: {
              ...prev.sessionCounts,
              excuse: prev.sessionCounts.excuse + 1,
            },
            entries: [created, ...prev.entries],
          }));
          setActiveTool(null);
        }}
      />
    );
  }

  const navItems: {
    id: TabId;
    label: string;
    icon: (active: boolean) => React.ReactNode;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: (active) => (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      ),
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: (active) => (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      ),
    },
    {
      id: 'diary',
      label: 'Diary',
      icon: (active) => (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      ),
    },
    {
      id: 'progress',
      label: 'Progress',
      icon: (active) => (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 20V14M10 20V8M16 20V11M22 20H2" />
        </svg>
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: (active) => (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-nw-bg text-nw-on-bg font-body">
      {/* Desktop Left Navigation Rail + Responsive Sanctuary Shell */}
      <div className="max-w-6xl mx-auto md:flex md:gap-8 md:px-6 md:py-8">
        <aside className="hidden md:flex md:w-56 md:shrink-0 flex-col justify-between sticky top-8 self-start h-[calc(100vh-4rem)] bg-nw-surface rounded-2xl p-4 border border-nw-outline-variant">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3 px-2 pt-1">
              <div className="w-10 h-10 rounded-xl bg-nw-surface-low flex items-center justify-center shrink-0">
                <SanctuaryEmblemSvg className="w-6 h-6 text-nw-primary" />
              </div>
              <span className="font-headline text-headline-md text-nw-on-surface whitespace-nowrap">
                Nafs Warrior
              </span>
            </div>

            <nav aria-label="Desktop navigation" className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl font-label text-label-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-nw-primary text-nw-on-primary'
                        : 'text-nw-on-surface-variant hover:bg-nw-surface-low hover:text-nw-on-surface'
                    }`}
                  >
                    {item.icon(active)}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => openTool('panic', 1)}
            className="w-full rounded-[28px] bg-nw-primary-container text-nw-on-primary-container py-2.5 px-4 min-h-[44px] font-label text-label-sm hover:opacity-90 transition-opacity"
          >
            Breathe now
          </button>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex-1 min-w-0 max-w-md md:max-w-none mx-auto px-5 pt-6 pb-24 md:px-0 md:pt-0 md:pb-8">
          {activeTab === 'home' && (
            <HomeView
              state={state}
              onOpenTool={openTool}
              onNavigateTab={setActiveTab}
              onToggleWeekDay={handleToggleWeekDay}
              onToggleTodaysFocus={handleToggleTodaysFocus}
              onDismissPaused={() => setState((prev) => ({ ...prev, pausedSession: null }))}
            />
          )}

          {activeTab === 'tools' && (
            <ToolsView
              state={state}
              onOpenTool={openTool}
              onSaveFeedback={(text) =>
                setState((prev) => ({
                  ...prev,
                  feedbackNotes: [
                    { id: `fb-${Date.now()}`, text, createdAt: new Date().toISOString() },
                    ...prev.feedbackNotes,
                  ],
                }))
              }
            />
          )}

          {activeTab === 'diary' && (
            <DiaryView
              entries={state.entries}
              onAddEntry={handleAddEntry}
              onToggleActionCompleted={(id) =>
                setState((prev) => ({
                  ...prev,
                  entries: prev.entries.map((e) =>
                    e.id === id ? { ...e, completed: !e.completed } : e
                  ),
                }))
              }
              onDeleteEntry={(id) =>
                setState((prev) => ({
                  ...prev,
                  entries: prev.entries.filter((e) => e.id !== id),
                }))
              }
              onNavigateTab={setActiveTab}
              onOpenPanicCanvas={() => openTool('panic', 3)}
            />
          )}

          {activeTab === 'progress' && <ProgressView state={state} />}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              onUpdateName={(userName) => setState((prev) => ({ ...prev, userName }))}
              onUpdateFocus={(todaysFocus) => setState((prev) => ({ ...prev, todaysFocus }))}
              onToggleDarkMode={() => setState((prev) => ({ ...prev, darkMode: !prev.darkMode }))}
              onSelectBreathingPattern={(pattern) => {
                const preset = BREATHING_PRESETS[pattern];
                setState((prev) => ({
                  ...prev,
                  breathingPace: {
                    pattern,
                    inhale: preset.inhale,
                    hold: preset.hold,
                    exhale: preset.exhale,
                    holdAfterExhale: preset.holdAfterExhale,
                  },
                }));
              }}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onReplayOnboarding={() =>
                setState((prev) => ({ ...prev, hasCompletedOnboarding: false }))
              }
              onResetAll={() =>
                setState({ ...INITIAL_STATE, hasCompletedOnboarding: true })
              }
            />
          )}
        </div>
      </div>

      {/* Fixed Bottom Navigation Bar (Mobile — Matches Stitch Shell) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-nw-surface border-t border-nw-outline-variant"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 h-[68px]">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-nw-primary'
                    : 'text-nw-on-surface-variant hover:text-nw-on-surface'
                }`}
              >
                {item.icon(active)}
                <span className="font-label text-label-sm">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
