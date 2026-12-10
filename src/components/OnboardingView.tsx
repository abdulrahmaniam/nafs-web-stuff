import React, { useState } from 'react';
import { BREATHING_PRESETS } from '../store/sanctuaryStore';
import { BreathingPatternId } from '../types';
import { CourtyardSvg, SanctuaryEmblemSvg } from './SanctuaryArtwork';

interface OnboardingViewProps {
  initialName: string;
  initialIntention: string;
  initialFocus: string;
  initialPattern: BreathingPatternId;
  onComplete: (payload: {
    userName: string;
    userEmail: string;
    intention: string;
    todaysFocus: string;
    pattern: BreathingPatternId;
  }) => void;
  onSkip: () => void;
}

const INTENTION_OPTIONS = [
  {
    title: 'Evening calm & digital discipline',
    subtitle: 'Set a gentle boundary with screens after Isha.',
  },
  {
    title: 'Steady relief during panic waves',
    subtitle: 'Keep breath and grounding one tap away.',
  },
  {
    title: 'Interrupting urges with compassion',
    subtitle: 'Pause autopilot and notice triggers without shame.',
  },
  {
    title: 'Reframing nafs excuses gently',
    subtitle: 'Meet "just this once" with clarity and adab.',
  },
];

const FOCUS_PRESETS = [
  'Leave phone charging outside the bedroom after Isha.',
  'Make fresh wudu when evening restlessness rises.',
  'Pause for three slow breaths before opening any feed.',
  'Read two ayahs with reflection before sleep.',
];

export function OnboardingView({
  initialName,
  initialIntention,
  initialFocus,
  initialPattern,
  onComplete,
  onSkip,
}: OnboardingViewProps) {
  const [step, setStep] = useState<number>(1);
  const [userName, setUserName] = useState(initialName || 'Amina');
  const [userEmail, setUserEmail] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [showGoogleSheet, setShowGoogleSheet] = useState(false);
  const [intention, setIntention] = useState(initialIntention);
  const [todaysFocus, setTodaysFocus] = useState(initialFocus);
  const [pattern, setPattern] = useState<BreathingPatternId>(initialPattern);

  const handleSelectGoogleAccount = (name: string, email: string) => {
    setUserName(name);
    setUserEmail(email);
    setShowGoogleSheet(false);
  };

  const handleNext = () => {
    if (step < 5) {
      setStep((s) => s + 1);
    } else {
      onComplete({
        userName: userName.trim() || 'Amina',
        userEmail: userEmail.trim(),
        intention,
        todaysFocus: todaysFocus.trim() || FOCUS_PRESETS[0],
        pattern,
      });
    }
  };

  return (
    <div className="min-h-screen bg-nw-bg text-nw-on-bg flex flex-col justify-center">
      <div className="min-h-screen md:min-h-[680px] w-full max-w-md mx-auto md:my-8 md:rounded-2xl md:bg-nw-surface md:border md:border-nw-outline-variant px-5 py-6 md:p-8 flex flex-col justify-between gap-6">
        {/* Top bar: 5-step dot indicators top-left + Skip top-right */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" aria-label={`Step ${step} of 5`}>
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => num <= step && setStep(num)}
                aria-label={`Go to step ${num}`}
                className={`h-2 rounded-full transition-all duration-150 ${
                  num === step
                    ? 'w-6 bg-nw-primary'
                    : num < step
                      ? 'w-2 bg-nw-primary/50 cursor-pointer'
                      : 'w-2 bg-nw-outline-variant cursor-default'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[28px] text-nw-on-surface-variant hover:text-nw-on-surface text-label-lg whitespace-nowrap shrink-0"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[28px] text-nw-on-surface-variant hover:text-nw-on-surface text-label-lg whitespace-nowrap shrink-0"
            >
              Skip
            </button>
          </div>
        </header>

        {/* Main Onboarding Content */}
        <main className="flex flex-col gap-6 my-auto">
          {step === 1 && (
            <>
              {/* Hand-drawn single-accent SVG sanctuary emblem */}
              <div className="w-14 h-14 rounded-2xl bg-nw-surface-low flex items-center justify-center">
                <SanctuaryEmblemSvg className="w-8 h-8 text-nw-primary" />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="font-display text-display-lg-mobile text-nw-on-surface text-balance">
                  As-salamu alaykum.
                </h1>
                <p className="font-body text-body-lg text-nw-on-surface-variant text-pretty">
                  A quiet, private space for the moments between professional care—grounded in adab,
                  never shame.
                </p>
              </div>

              <section className="flex flex-col gap-3">
                <input
                  id="user-name"
                  type="text"
                  aria-label="Your first name or nickname"
                  placeholder="What should we call you?"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full rounded-2xl bg-nw-surface-low border border-transparent px-4 py-3 min-h-[48px] font-body text-body-lg text-nw-on-surface placeholder:text-nw-on-surface-variant focus:outline-none focus:ring-2 focus:ring-nw-primary"
                />

                <button
                  type="button"
                  onClick={() => setShowGoogleSheet(true)}
                  className="w-full inline-flex items-center justify-center gap-3 rounded-[28px] bg-nw-surface text-nw-on-surface border border-nw-outline-variant px-6 py-3 min-h-[48px] transition-colors duration-150 hover:bg-nw-surface-low"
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
                    <path d="M20 12.2c0-.7-.1-1.3-.2-2H12v3.8h4.5c-.2 1-.8 1.9-1.7 2.5v2.1h2.7c1.6-1.5 2.5-3.7 2.5-6.4Z" />
                    <path d="M12 20c2.2 0 4.1-.7 5.5-2l-2.7-2.1c-.7.5-1.7.8-2.8.8-2.1 0-4-1.4-4.6-3.4H4.6v2.1C6 18.2 8.8 20 12 20Z" />
                    <path d="M7.4 13.3c-.2-.5-.3-1-.3-1.6s.1-1.1.3-1.6V8H4.6C3.9 9.2 3.5 10.6 3.5 12s.4 2.8 1.1 4l2.8-2.7Z" />
                    <path d="M12 6.8c1.2 0 2.3.4 3.1 1.2l2.4-2.4C16.1 4.3 14.2 3.5 12 3.5 8.8 3.5 6 5.3 4.6 8l2.8 2.1c.6-2 2.5-3.3 4.6-3.3Z" />
                  </svg>
                  <span className="font-label text-label-lg whitespace-nowrap">
                    {userEmail ? `Selected: ${userName}` : 'Continue with Google'}
                  </span>
                </button>

                {showEmailInput ? (
                  <input
                    type="email"
                    aria-label="Email address (optional, stored locally)"
                    placeholder="Email (optional, stays on device)"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full rounded-2xl bg-nw-surface-low border border-transparent px-4 py-3 min-h-[48px] font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:outline-none focus:ring-2 focus:ring-nw-primary"
                  />
                ) : (
                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setShowEmailInput(true)}
                      className="min-h-[44px] px-3 text-nw-on-surface-variant hover:text-nw-primary transition-colors"
                    >
                      <span className="font-label text-label-sm">Or sign up with email</span>
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-nw-primary">Niyyah · Intention</span>
                <h1 className="font-headline text-headline-lg text-nw-on-surface text-balance">
                  What brings you here today, {userName || 'friend'}?
                </h1>
                <p className="font-body text-body-md text-nw-on-surface-variant">
                  Choose a gentle anchor. You can adjust this anytime in Settings.
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                {INTENTION_OPTIONS.map((opt) => {
                  const selected = intention === opt.title;
                  return (
                    <button
                      key={opt.title}
                      type="button"
                      onClick={() => setIntention(opt.title)}
                      className={`w-full text-left rounded-2xl p-4 border transition-colors duration-150 ${
                        selected
                          ? 'bg-nw-primary-container/60 border-nw-primary text-nw-on-surface'
                          : 'bg-nw-surface-low border-transparent text-nw-on-surface hover:bg-nw-surface-container'
                      }`}
                    >
                      <div className="font-title text-title-sm">{opt.title}</div>
                      <div className="font-body text-body-md text-nw-on-surface-variant mt-0.5">
                        {opt.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-nw-primary">Daily Rhythm</span>
                <h1 className="font-headline text-headline-lg text-nw-on-surface text-balance">
                  Set one small daily focus.
                </h1>
                <p className="font-body text-body-md text-nw-on-surface-variant">
                  Small, steady protection works better than harsh promises.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <textarea
                  rows={2}
                  aria-label="Your daily focus"
                  value={todaysFocus}
                  onChange={(e) => setTodaysFocus(e.target.value)}
                  className="w-full rounded-2xl bg-nw-surface-low border border-transparent p-4 font-body text-body-md text-nw-on-surface focus:outline-none focus:ring-2 focus:ring-nw-primary resize-none"
                />
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-sm text-nw-on-surface-variant">
                    Or choose a calm starting boundary:
                  </span>
                  {FOCUS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTodaysFocus(preset)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-body-md transition-colors ${
                        todaysFocus === preset
                          ? 'bg-nw-primary text-nw-on-primary'
                          : 'bg-nw-surface-low text-nw-on-surface-variant hover:bg-nw-surface-container'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-nw-primary">Emergency Pace</span>
                <h1 className="font-headline text-headline-lg text-nw-on-surface text-balance">
                  Preferred breathing rhythm
                </h1>
                <p className="font-body text-body-md text-nw-on-surface-variant">
                  When a wave hits, the Panic Attack tool opens directly to this cadence.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {(Object.keys(BREATHING_PRESETS) as BreathingPatternId[]).map((key) => {
                  const preset = BREATHING_PRESETS[key];
                  const selected = pattern === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPattern(key)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-colors ${
                        selected
                          ? 'bg-nw-primary-container/60 border-nw-primary text-nw-on-surface'
                          : 'bg-nw-surface-low border-transparent text-nw-on-surface hover:bg-nw-surface-container'
                      }`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="font-title text-title-sm">{preset.label}</span>
                        <span className="font-body text-body-md text-nw-on-surface-variant tabular-nums">
                          {preset.inhale}s inhale · {preset.hold}s hold · {preset.exhale}s exhale
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-nw-primary bg-nw-primary' : 'border-nw-outline'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-nw-on-primary" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-nw-primary">Sanctuary Ready</span>
                <h1 className="font-headline text-headline-lg text-nw-on-surface text-balance">
                  Your courtyard is waiting, {userName || 'Amina'}.
                </h1>
                <p className="font-body text-body-md text-nw-on-surface-variant">
                  Every breath you slow, every urge you pause, and every excuse you reframe builds your
                  quiet sanctuary.
                </p>
              </div>

              <div className="rounded-2xl bg-nw-surface-low p-6 flex flex-col items-center gap-4">
                <CourtyardSvg tier={3} className="w-full max-w-[260px] h-28 text-nw-primary" />
                <div className="text-center">
                  <div className="font-title text-title-sm text-nw-on-surface">
                    Today&apos;s focus
                  </div>
                  <div className="font-body text-body-md text-nw-on-surface-variant mt-1">
                    {todaysFocus}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>

        {/* Bottom primary CTA */}
        <footer className="flex flex-col gap-2 pt-3">
          <button
            type="button"
            onClick={handleNext}
            className="w-full inline-flex items-center justify-center rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-3 min-h-[48px] transition-opacity duration-150 hover:opacity-90 active:scale-[0.99]"
          >
            <span className="font-label text-label-lg">
              {step < 5 ? 'Continue' : 'Enter Sanctuary'}
            </span>
          </button>
          <p className="font-label text-label-sm text-nw-on-surface-variant text-center">
            Writings stay private on your device.
          </p>
        </footer>
      </div>

      {/* Native-style Google Account Chooser Bottom Sheet */}
      {showGoogleSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-nw-on-surface/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Choose an account"
        >
          <div className="w-full max-w-md bg-nw-surface border-t md:border border-nw-outline-variant rounded-t-2xl md:rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Choose an account
              </h2>
              <button
                type="button"
                onClick={() => setShowGoogleSheet(false)}
                aria-label="Close account chooser"
                className="w-11 h-11 rounded-full flex items-center justify-center text-nw-on-surface-variant hover:bg-nw-surface-low"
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

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSelectGoogleAccount('Amina', 'amina.rahman@gmail.com')}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-nw-outline-variant bg-nw-surface hover:bg-nw-surface-low text-left transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-nw-surface-container text-nw-primary flex items-center justify-center font-headline text-title-sm shrink-0">
                  A
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-nw-on-surface">Amina Rahman</span>
                  <span className="font-label text-label-sm text-nw-on-surface-variant">
                    amina.rahman@gmail.com
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectGoogleAccount('Yusuf', 'yusuf.tariq@gmail.com')}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-nw-outline-variant bg-nw-surface hover:bg-nw-surface-low text-left transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-nw-surface-container text-nw-primary flex items-center justify-center font-headline text-title-sm shrink-0">
                  Y
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-sm text-nw-on-surface">Yusuf Tariq</span>
                  <span className="font-label text-label-sm text-nw-on-surface-variant">
                    yusuf.tariq@gmail.com
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
