import React, { useEffect, useState } from 'react';
import { DiaryEntry } from '../types';

interface UrgeToolProps {
  onClose: () => void;
  onComplete: (payload: {
    urgeEntry: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>;
    actionPlanEntry?: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>;
  }) => void;
}

const INTERRUPT_QUESTIONS = [
  'Am I tired, hungry, lonely, or avoiding something right now?',
  'Will giving in bring peace an hour from now?',
  'Have I changed rooms or made wudu yet?',
  'Can I give myself just 10 quiet minutes before deciding?',
];

const TRIGGERS = ['Late-night fatigue', 'Stress', 'Boredom', 'Loneliness', 'Scrolling loop'];

const NEXT_STEPS = [
  'Put phone charging outside the room and make wudu',
  'Step outside or open a window for 2 minutes of fresh air',
  'Pray two quiet rak\'ahs or make istighfar 33 times',
  'Drink a glass of cold water and read 3 ayahs',
];

export function UrgeTool({ onClose, onComplete }: UrgeToolProps) {
  const [step, setStep] = useState(1);

  // Step 1: 3 slow breath cycles
  const [cycle, setCycle] = useState(1);
  const [phase, setPhase] = useState<'Inhale' | 'Exhale'>('Inhale');
  const [sec, setSec] = useState(4);
  const [completedAll3, setCompletedAll3] = useState(false);

  // Step 2: 4 yes/no interrupt questions
  const [answers, setAnswers] = useState<Record<number, 'yes' | 'no'>>({});

  // Step 3: Trigger logging
  const [selectedTrigger, setSelectedTrigger] = useState('Late-night fatigue');
  const [intensity, setIntensity] = useState(3);
  const [urgeNotes, setUrgeNotes] = useState('');

  // Step 4: One small next step
  const [nextStep, setNextStep] = useState(NEXT_STEPS[0]);
  const [saveToActionPlan, setSaveToActionPlan] = useState(true);

  useEffect(() => {
    if (step !== 1 || completedAll3) return;
    const timer = window.setInterval(() => {
      setSec((prev) => {
        if (prev > 1) return prev - 1;
        if (phase === 'Inhale') {
          setPhase('Exhale');
          return 5;
        }
        if (cycle < 3) {
          setCycle((c) => c + 1);
          setPhase('Inhale');
          return 4;
        }
        setCompletedAll3(true);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, phase, cycle, completedAll3]);

  const handleSave = () => {
    const yesCount = Object.values(answers).filter((v) => v === 'yes').length;
    const summaryBody = [
      `Trigger: ${selectedTrigger} (intensity ${intensity}/5).`,
      `Interrupt check: ${yesCount}/4 questions answered yes.`,
      urgeNotes.trim() ? urgeNotes.trim() : null,
      `Next step: ${nextStep}`,
    ]
      .filter(Boolean)
      .join(' ');

    onComplete({
      urgeEntry: {
        category: 'urges',
        title: `${selectedTrigger} pause`,
        body: summaryBody,
        trigger: selectedTrigger,
        intensity,
      },
      actionPlanEntry: saveToActionPlan
        ? {
            category: 'action-plan',
            title: nextStep,
            body: `Created from Urge Button (${selectedTrigger.toLowerCase()}).`,
            completed: false,
          }
        : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-nw-bg text-nw-on-bg flex flex-col justify-center">
      <div className="min-h-screen md:min-h-[680px] w-full max-w-md mx-auto md:my-6 md:rounded-2xl md:bg-nw-surface md:border md:border-nw-outline-variant px-5 py-6 md:p-7 flex flex-col justify-between gap-5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-nw-primary">
              Urge Button · Step {step} of 4
            </span>
            <h1 className="font-headline text-headline-lg text-nw-on-surface">
              {step === 1
                ? 'Three slow breaths'
                : step === 2
                  ? 'Honest interrupt'
                  : step === 3
                    ? 'Log the trigger'
                    : 'One small next step'}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Urge Button"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-nw-surface border border-nw-outline-variant text-nw-on-surface hover:bg-nw-surface-low shrink-0"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setStep(num)}
              aria-label={`Jump to step ${num}`}
              className={`h-1.5 rounded-full transition-colors ${
                num <= step ? 'bg-nw-primary' : 'bg-nw-outline-variant'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <main className="flex flex-col items-center gap-6 my-auto">
            <div className="w-52 h-52 flex items-center justify-center">
              <div
                className={`w-44 h-44 rounded-full bg-nw-primary-container border-2 border-nw-primary flex flex-col items-center justify-center gap-1 transition-transform duration-1000 ease-in-out ${
                  completedAll3
                    ? 'scale-100'
                    : phase === 'Inhale'
                      ? 'scale-105'
                      : 'scale-[0.86]'
                }`}
              >
                <span className="font-headline text-headline-md text-nw-on-primary-container">
                  {completedAll3 ? 'Clear' : phase}
                </span>
                <span className="font-label text-label-sm text-nw-on-primary-container tabular-nums">
                  {completedAll3 ? '3 of 3 complete' : `Cycle ${cycle} of 3 · ${sec}s`}
                </span>
              </div>
            </div>
            <p className="font-body text-body-md text-nw-on-surface-variant text-center max-w-xs">
              Urges crest like waves—pause for 30 seconds before acting on autopilot.
            </p>
          </main>
        )}

        {step === 2 && (
          <main className="flex flex-col gap-3 my-auto">
            <p className="font-body text-body-md text-nw-on-surface-variant">
              Answer honestly without judgment.
            </p>
            <div className="flex flex-col gap-2.5">
              {INTERRUPT_QUESTIONS.map((q, idx) => (
                <div
                  key={q}
                  className="bg-nw-surface-low rounded-2xl p-3.5 flex flex-col gap-2.5"
                >
                  <p className="font-body text-body-md text-nw-on-surface">{q}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['yes', 'no'] as const).map((choice) => {
                      const active = answers[idx] === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [idx]: choice }))}
                          className={`rounded-[28px] py-2 min-h-[40px] font-label text-label-sm capitalize transition-colors ${
                            active
                              ? 'bg-nw-primary text-nw-on-primary'
                              : 'bg-nw-surface text-nw-on-surface-variant hover:bg-nw-surface-container'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </main>
        )}

        {step === 3 && (
          <main className="flex flex-col gap-4 my-auto">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                What sparked the wave?
              </span>
              <div className="flex flex-wrap gap-2">
                {TRIGGERS.map((trig) => (
                  <button
                    key={trig}
                    type="button"
                    onClick={() => setSelectedTrigger(trig)}
                    className={`rounded-[28px] px-3.5 py-2 min-h-[40px] font-label text-label-sm transition-colors ${
                      selectedTrigger === trig
                        ? 'bg-nw-primary text-nw-on-primary'
                        : 'bg-nw-surface-low text-nw-on-surface-variant hover:bg-nw-surface-container'
                    }`}
                  >
                    {trig}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-nw-surface-low rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-nw-on-surface">Urge intensity</span>
                <span className="font-label text-label-sm text-nw-primary tabular-nums">
                  {intensity} / 5
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-nw-primary"
              />
            </div>

            <textarea
              rows={3}
              placeholder="What was happening right before the urge appeared?"
              value={urgeNotes}
              onChange={(e) => setUrgeNotes(e.target.value)}
              className="w-full rounded-2xl bg-nw-surface-low border-0 p-3.5 font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:ring-2 focus:ring-nw-primary resize-none"
            />
          </main>
        )}

        {step === 4 && (
          <main className="flex flex-col gap-3 my-auto">
            <p className="font-body text-body-md text-nw-on-surface-variant">
              Pick one tiny, physical reset for the next 5 minutes:
            </p>
            <div className="flex flex-col gap-2">
              {NEXT_STEPS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setNextStep(item)}
                  className={`text-left p-3.5 rounded-2xl font-body text-body-md transition-colors ${
                    nextStep === item
                      ? 'bg-nw-primary text-nw-on-primary'
                      : 'bg-nw-surface-low text-nw-on-surface hover:bg-nw-surface-container'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={saveToActionPlan}
                onChange={(e) => setSaveToActionPlan(e.target.checked)}
                className="w-5 h-5 rounded border-nw-outline text-nw-primary focus:ring-nw-primary"
              />
              <span className="font-body text-body-md text-nw-on-surface-variant">
                Add this to my Action Plan in Diary
              </span>
            </label>
          </main>
        )}

        <footer className="flex items-center gap-2.5 pt-1">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-[28px] bg-nw-surface-low text-nw-on-surface px-5 py-3 min-h-[48px] font-label text-label-lg hover:bg-nw-surface-container"
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-3 min-h-[48px] font-label text-label-lg hover:opacity-90"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-3 min-h-[48px] font-label text-label-lg hover:opacity-90"
            >
              Save pause &amp; return (+20 pts)
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
