import React, { useRef, useState } from 'react';
import { BREATHING_PRESETS } from '../store/sanctuaryStore';
import { BreathingPatternId, SanctuaryState } from '../types';

interface SettingsViewProps {
  state: SanctuaryState;
  onUpdateName: (name: string) => void;
  onUpdateFocus: (focus: string) => void;
  onToggleDarkMode: () => void;
  onSelectBreathingPattern: (pattern: BreathingPatternId) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => boolean;
  onReplayOnboarding: () => void;
  onResetAll: () => void;
}

export function SettingsView({
  state,
  onUpdateName,
  onUpdateFocus,
  onToggleDarkMode,
  onSelectBreathingPattern,
  onExportJson,
  onImportJson,
  onReplayOnboarding,
  onResetAll,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(state.userName);
  const [focusInput, setFocusInput] = useState(state.todaysFocus);
  const [savedFeedback, setSavedFeedback] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setSavedFeedback(msg);
    window.setTimeout(() => setSavedFeedback(''), 2200);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateName(nameInput.trim() || 'Amina');
    onUpdateFocus(focusInput.trim() || 'Leave phone charging outside the bedroom after Isha.');
    showToast('Preferences saved on this device.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = onImportJson(reader.result);
        showToast(ok ? 'Sanctuary backup restored.' : 'Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg text-nw-on-surface">Settings</h1>
          <p className="font-body text-body-md text-nw-on-surface-variant">
            Private preferences &amp; local-device backup.
          </p>
        </div>
        {savedFeedback && (
          <span className="font-label text-label-sm text-nw-primary">{savedFeedback}</span>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Profile & Daily Focus */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-nw-surface rounded-2xl p-5 flex flex-col gap-4"
        >
          <h2 className="font-headline text-headline-md text-nw-on-surface">
            Sanctuary profile
          </h2>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="settings-name" className="font-label text-label-sm text-nw-on-surface-variant">
              Greeting name
            </label>
            <input
              id="settings-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl bg-nw-surface-low border-0 px-3.5 py-2.5 min-h-[44px] font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="settings-focus" className="font-label text-label-sm text-nw-on-surface-variant">
              Today&apos;s focus
            </label>
            <textarea
              id="settings-focus"
              rows={2}
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              className="w-full rounded-xl bg-nw-surface-low border-0 p-3.5 font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-[28px] bg-nw-primary text-nw-on-primary py-2.5 min-h-[44px] font-label text-label-lg hover:opacity-90"
          >
            Save profile
          </button>
        </form>

        {/* Appearance & Breathing Pace */}
        <div className="flex flex-col gap-4">
          <section className="bg-nw-surface rounded-2xl p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Night sanctuary theme
              </h2>
              <p className="font-body text-body-md text-nw-on-surface-variant">
                Soft slate-teal dark palette for late-night reading.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.darkMode}
              onClick={onToggleDarkMode}
              className={`w-14 h-8 rounded-full p-1 transition-colors shrink-0 ${
                state.darkMode ? 'bg-nw-primary' : 'bg-nw-surface-container'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-nw-surface transition-transform ${
                  state.darkMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </section>

          <section className="bg-nw-surface rounded-2xl p-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-nw-on-surface">
              Default breathing pace
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(BREATHING_PRESETS) as BreathingPatternId[]).map((key) => {
                const active = state.breathingPace.pattern === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelectBreathingPattern(key);
                      showToast(`Default set to ${BREATHING_PRESETS[key].label}`);
                    }}
                    className={`rounded-[28px] py-2 min-h-[40px] font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-nw-primary text-nw-on-primary'
                        : 'bg-nw-surface-low text-nw-on-surface-variant hover:bg-nw-surface-container'
                    }`}
                  >
                    {BREATHING_PRESETS[key].label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Local Data & JSON Export */}
          <section className="bg-nw-surface rounded-2xl p-5 flex flex-col gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Local data &amp; backup
              </h2>
              <p className="font-body text-body-md text-nw-on-surface-variant">
                Everything stays in your browser&apos;s local storage. Export anytime.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onExportJson();
                  showToast('JSON exported.');
                }}
                className="rounded-[28px] bg-nw-primary text-nw-on-primary px-4 py-2.5 min-h-[44px] font-label text-label-sm hover:opacity-90"
              >
                Export JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-[28px] bg-nw-surface-low text-nw-on-surface px-4 py-2.5 min-h-[44px] font-label text-label-sm hover:bg-nw-surface-container"
              >
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-nw-outline-variant">
              <button
                type="button"
                onClick={onReplayOnboarding}
                className="font-label text-label-sm text-nw-primary hover:underline min-h-[40px]"
              >
                Replay welcome steps
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="font-label text-label-sm text-nw-error hover:underline min-h-[40px]"
                >
                  Reset local data
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                      showToast('Reset to fresh Sanctuary.');
                    }}
                    className="font-label text-label-sm text-nw-error underline min-h-[40px]"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="font-label text-label-sm text-nw-on-surface-variant min-h-[40px]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
