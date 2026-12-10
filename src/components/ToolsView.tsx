import React, { useState } from 'react';
import { ActiveTool, SanctuaryState } from '../types';
import { ExcuseToolSvg, PanicToolSvg, UrgeToolSvg } from './SanctuaryArtwork';

interface ToolsViewProps {
  state: SanctuaryState;
  onOpenTool: (tool: ActiveTool, initialStep?: number) => void;
  onSaveFeedback: (text: string) => void;
}

export function ToolsView({ state, onOpenTool, onSaveFeedback }: ToolsViewProps) {
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    onSaveFeedback(feedbackText.trim());
    setFeedbackText('');
    setFeedbackSaved(true);
    setTimeout(() => {
      setFeedbackSaved(false);
      setShowFeedbackModal(false);
    }, 1100);
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-nw-on-surface">Tools</h1>
        <p className="font-body text-body-md text-nw-on-surface-variant">
          Quiet, private companions for the exact moment a wave hits.
        </p>
      </header>

      <main className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {/* Tool 1: Panic Attack */}
          <button
            type="button"
            onClick={() => onOpenTool('panic', 1)}
            className="h-full bg-nw-surface rounded-2xl p-4 flex flex-col gap-3 text-left hover:bg-nw-surface-low transition-colors duration-150"
          >
            <div className="w-full h-24 rounded-xl bg-nw-surface-low flex items-center justify-center">
              <PanicToolSvg className="w-40 h-20 text-nw-primary" />
            </div>
            <div className="flex items-center justify-between gap-2 w-full">
              <h2 className="font-headline text-headline-md text-nw-on-surface">Panic Attack</h2>
              <span className="font-label text-label-sm px-3 py-1 rounded-full bg-nw-surface-container text-nw-primary tabular-nums whitespace-nowrap">
                {state.sessionCounts.panic} sessions
              </span>
            </div>
            <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
              Guided breathing circle, 5-4-3-2-1 grounding, and a quiet canvas to draw what the
              anxiety feels like.
            </p>
          </button>

          {/* Tool 2: Urge Button */}
          <button
            type="button"
            onClick={() => onOpenTool('urge', 1)}
            className="h-full bg-nw-surface rounded-2xl p-4 flex flex-col gap-3 text-left hover:bg-nw-surface-low transition-colors duration-150"
          >
            <div className="w-full h-24 rounded-xl bg-nw-surface-low flex items-center justify-center">
              <UrgeToolSvg className="w-40 h-20 text-nw-primary" />
            </div>
            <div className="flex items-center justify-between gap-2 w-full">
              <h2 className="font-headline text-headline-md text-nw-on-surface">Urge Button</h2>
              <span className="font-label text-label-sm px-3 py-1 rounded-full bg-nw-surface-container text-nw-primary tabular-nums whitespace-nowrap">
                {state.sessionCounts.urge} sessions
              </span>
            </div>
            <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
              Three slow breath cycles, four honest yes/no interrupt questions, trigger logging, and
              one small next step.
            </p>
          </button>

          {/* Tool 3: Excuse Button */}
          <button
            type="button"
            onClick={() => onOpenTool('excuse', 1)}
            className="h-full bg-nw-surface rounded-2xl p-4 flex flex-col gap-3 text-left hover:bg-nw-surface-low transition-colors duration-150 md:col-span-2 lg:col-span-1"
          >
            <div className="w-full h-24 rounded-xl bg-nw-surface-low flex items-center justify-center">
              <ExcuseToolSvg className="w-40 h-20 text-nw-primary" />
            </div>
            <div className="flex items-center justify-between gap-2 w-full">
              <h2 className="font-headline text-headline-md text-nw-on-surface">Excuse Button</h2>
              <span className="font-label text-label-sm px-3 py-1 rounded-full bg-nw-surface-container text-nw-primary tabular-nums whitespace-nowrap">
                {state.sessionCounts.excuse} sessions
              </span>
            </div>
            <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
              Name the lie the nafs is whispering—like &quot;Just this once&quot;—reframe it with
              truth, and write what you learned.
            </p>
          </button>
        </div>

        {/* Two smaller sub-cards below: Feedback and Contact & Credits */}
        <section className="grid grid-cols-2 gap-3 items-stretch">
          <button
            type="button"
            onClick={() => setShowFeedbackModal(true)}
            className="h-full bg-nw-surface rounded-2xl p-3.5 flex flex-col justify-between gap-3 text-left hover:bg-nw-surface-low transition-colors"
          >
            <svg
              className="w-5 h-5 text-nw-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
            </svg>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-sm text-nw-on-surface">Feedback</span>
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                Share ideas
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowCreditsModal(true)}
            className="h-full bg-nw-surface rounded-2xl p-3.5 flex flex-col justify-between gap-3 text-left hover:bg-nw-surface-low transition-colors"
          >
            <svg
              className="w-5 h-5 text-nw-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-sm text-nw-on-surface">Credits</span>
              <span className="font-label text-label-sm text-nw-on-surface-variant">
                Team &amp; research
              </span>
            </div>
          </button>
        </section>
      </main>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nw-on-surface/45 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Share feedback"
        >
          <div className="w-full max-w-sm bg-nw-surface border border-nw-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-nw-on-surface">Share ideas</h2>
              <button
                type="button"
                onClick={() => setShowFeedbackModal(false)}
                aria-label="Close feedback"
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
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="font-body text-body-md text-nw-on-surface-variant">
              Notes are saved locally in your Sanctuary export so nothing leaves your device without
              you.
            </p>
            <form onSubmit={handleSubmitFeedback} className="flex flex-col gap-3">
              <textarea
                rows={3}
                placeholder="What would make a late-night wave easier to navigate?"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="w-full rounded-xl bg-nw-surface-low border-0 p-3 font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:ring-2 focus:ring-nw-primary resize-none"
              />
              <button
                type="submit"
                className="w-full rounded-[28px] bg-nw-primary text-nw-on-primary py-3 min-h-[48px] font-label text-label-lg hover:opacity-90"
              >
                {feedbackSaved ? 'Saved privately' : 'Save note'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Credits Modal */}
      {showCreditsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nw-on-surface/45 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Team and research credits"
        >
          <div className="w-full max-w-sm bg-nw-surface border border-nw-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-nw-on-surface">
                Team &amp; research
              </h2>
              <button
                type="button"
                onClick={() => setShowCreditsModal(false)}
                aria-label="Close credits"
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
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex flex-col gap-3 font-body text-body-md text-nw-on-surface-variant">
              <p>
                <strong className="text-nw-on-surface">Nafs Warrior</strong> blends classical
                tazkiyah (self-purification with adab and mercy) with evidence-based somatic
                breathing, 5-4-3-2-1 sensory grounding, and cognitive reframing.
              </p>
              <p>
                Designed as a quiet companion between professional care—never a replacement for a
                qualified clinician or trusted scholar.
              </p>
              <p className="text-label-sm text-nw-primary">
                100% local storage · Zero trackers · Export anytime
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreditsModal(false)}
              className="w-full rounded-[28px] bg-nw-primary text-nw-on-primary py-3 min-h-[48px] font-label text-label-lg hover:opacity-90"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
