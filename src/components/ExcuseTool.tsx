import React, { useState } from 'react';
import { DiaryEntry } from '../types';

interface ExcuseToolProps {
  onClose: () => void;
  onComplete: (entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>) => void;
}

const EXCUSE_WHISPERS: { excuse: string; truth: string }[] = [
  {
    excuse: '"Just this once"',
    truth: '"Just once" is how the nafs hides the cost of tomorrow morning\'s heaviness.',
  },
  {
    excuse: '"I\'m too stressed"',
    truth: 'Stress asks for rest and wudu, not another weight on my heart.',
  },
  {
    excuse: '"I\'ll start tomorrow"',
    truth: 'Mercy is available right now—no need to postpone peace until tomorrow.',
  },
  {
    excuse: '"Nobody will know"',
    truth: 'My Rabb sees me with compassion and honors every quiet turn back to Him.',
  },
];

export function ExcuseTool({ onClose, onComplete }: ExcuseToolProps) {
  const [step, setStep] = useState(1);
  const [excuse, setExcuse] = useState(EXCUSE_WHISPERS[0].excuse);
  const [reframe, setReframe] = useState(EXCUSE_WHISPERS[0].truth);
  const [learned, setLearned] = useState('');

  const handleSelectWhisper = (item: { excuse: string; truth: string }) => {
    setExcuse(item.excuse);
    setReframe(item.truth);
  };

  const handleSave = () => {
    const cleanTitle = excuse.trim().startsWith('"')
      ? excuse.trim()
      : `"${excuse.trim() || 'Quiet excuse'}"`;
    const bodyText = learned.trim()
      ? `Reframed: ${reframe.trim()} · Learned: ${learned.trim()}`
      : `Reframed: ${reframe.trim()}`;

    onComplete({
      category: 'excuses',
      title: cleanTitle,
      body: bodyText,
    });
  };

  return (
    <div className="min-h-screen bg-nw-bg text-nw-on-bg flex flex-col justify-center">
      <div className="min-h-screen md:min-h-[660px] w-full max-w-md mx-auto md:my-6 md:rounded-2xl md:bg-nw-surface md:border md:border-nw-outline-variant px-5 py-6 md:p-7 flex flex-col justify-between gap-5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-nw-primary">
              Excuse Button · Step {step} of 3
            </span>
            <h1 className="font-headline text-headline-lg text-nw-on-surface">
              {step === 1
                ? 'Name the whisper'
                : step === 2
                  ? 'Reframe with truth'
                  : 'What you learned'}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Excuse Button"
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

        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((num) => (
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
          <main className="flex flex-col gap-4 my-auto">
            <p className="font-body text-body-md text-nw-on-surface-variant">
              What line is the nafs whispering right now?
            </p>
            <div className="flex flex-col gap-2">
              {EXCUSE_WHISPERS.map((item) => (
                <button
                  key={item.excuse}
                  type="button"
                  onClick={() => handleSelectWhisper(item)}
                  className={`text-left p-3.5 rounded-2xl font-title text-title-sm transition-colors ${
                    excuse === item.excuse
                      ? 'bg-nw-primary text-nw-on-primary'
                      : 'bg-nw-surface-low text-nw-on-surface hover:bg-nw-surface-container'
                  }`}
                >
                  {item.excuse}
                </button>
              ))}
            </div>
            <input
              type="text"
              aria-label="Or type your own excuse"
              placeholder="Or type the exact thought..."
              value={excuse}
              onChange={(e) => setExcuse(e.target.value)}
              className="w-full rounded-2xl bg-nw-surface-low border-0 px-4 py-3 font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary"
            />
          </main>
        )}

        {step === 2 && (
          <main className="flex flex-col gap-4 my-auto">
            <div className="rounded-2xl bg-nw-surface-low p-4">
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                The whisper
              </span>
              <p className="font-title text-title-sm text-nw-on-surface mt-1">{excuse}</p>
            </div>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="reframe-input"
                className="font-label text-label-sm text-nw-primary"
              >
                Speak back with gentle truth
              </label>
              <textarea
                id="reframe-input"
                rows={4}
                value={reframe}
                onChange={(e) => setReframe(e.target.value)}
                className="w-full rounded-2xl bg-nw-surface-low border-0 p-4 font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary resize-none"
              />
            </div>
          </main>
        )}

        {step === 3 && (
          <main className="flex flex-col gap-4 my-auto">
            <div className="rounded-2xl bg-nw-surface-low p-4 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-nw-primary">Reframe ready</span>
              <p className="font-title text-title-sm text-nw-on-surface">{excuse}</p>
              <p className="font-body text-body-md text-nw-on-surface-variant">{reframe}</p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="learned-input"
                className="font-label text-label-sm text-nw-on-surface-variant"
              >
                What did you notice or learn? (optional)
              </label>
              <textarea
                id="learned-input"
                rows={3}
                placeholder="e.g., This whisper always shows up when I skip Maghrib rest."
                value={learned}
                onChange={(e) => setLearned(e.target.value)}
                className="w-full rounded-2xl bg-nw-surface-low border-0 p-3.5 font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:ring-2 focus:ring-nw-primary resize-none"
              />
            </div>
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
          {step < 3 ? (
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
              Save to Diary (+20 pts)
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
