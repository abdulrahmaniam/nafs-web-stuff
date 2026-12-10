import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BREATHING_PRESETS, formatShortDate } from '../store/sanctuaryStore';
import { BreathingPace, BreathingPatternId, DiaryEntry } from '../types';

interface PanicAttackToolProps {
  initialStep?: number;
  initialPace: BreathingPace;
  onUpdatePace: (pace: BreathingPace) => void;
  onPauseAndClose: (step: number, label: string) => void;
  onComplete: (payload: { drawingEntry?: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>; note?: string }) => void;
}

const GROUNDING_STEPS = [
  { count: 5, sense: 'See', prompt: 'Name 5 quiet things you can see right now.' },
  { count: 4, sense: 'Feel', prompt: 'Notice 4 physical textures (fabric, floor, cool air).' },
  { count: 3, sense: 'Hear', prompt: 'Listen for 3 distant or subtle sounds.' },
  { count: 2, sense: 'Smell', prompt: 'Notice 2 scents in the room or take 2 fresh breaths.' },
  { count: 1, sense: 'Anchor', prompt: 'One gentle reminder: Allah is near; this wave will pass.' },
];

const INK_SWATCHES = [
  { label: 'Forest Sage', color: '#2B6A53' },
  { label: 'Deep Teal', color: '#2E676F' },
  { label: 'Warm Earth', color: '#8C4F3C' },
  { label: 'Charcoal', color: '#2B3530' },
];

export function PanicAttackTool({
  initialStep = 1,
  initialPace,
  onUpdatePace,
  onPauseAndClose,
  onComplete,
}: PanicAttackToolProps) {
  const [step, setStep] = useState<number>(initialStep);

  // Step 1: Breathing Timer State
  const [pace, setPace] = useState<BreathingPace>(initialPace);
  const [isBreathingActive, setIsBreathingActive] = useState(true);
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'holdAfter'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState<number>(initialPace.inhale);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  // Step 2: 5-4-3-2-1 Grounding State
  const [checkedGrounding, setCheckedGrounding] = useState<Record<number, boolean>>({});

  // Step 3: Quiet Canvas Drawing State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState(INK_SWATCHES[0].color);
  const [brushSize, setBrushSize] = useState(4);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [drawingTitle, setDrawingTitle] = useState('Evening wave');
  const [drawingDataUrl, setDrawingDataUrl] = useState<string>('');

  // Step 4: Closing Reflection
  const [closingNote, setClosingNote] = useState('');

  // Reset phase when pace changes
  const selectPattern = (patternId: BreathingPatternId) => {
    const preset = BREATHING_PRESETS[patternId];
    const nextPace: BreathingPace = {
      pattern: patternId,
      inhale: preset.inhale,
      hold: preset.hold,
      exhale: preset.exhale,
      holdAfterExhale: preset.holdAfterExhale,
    };
    setPace(nextPace);
    onUpdatePace(nextPace);
    setPhase('inhale');
    setSecondsLeft(nextPace.inhale);
  };

  const updateCustomSlider = (field: 'inhale' | 'hold' | 'exhale', value: number) => {
    const nextPace: BreathingPace = {
      ...pace,
      [field]: value,
    };
    setPace(nextPace);
    onUpdatePace(nextPace);
  };

  // Live breathing cadence timer on Step 1
  useEffect(() => {
    if (step !== 1 || !isBreathingActive) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === 'inhale') {
          if (pace.hold > 0) {
            setPhase('hold');
            return pace.hold;
          }
          setPhase('exhale');
          return pace.exhale;
        }
        if (phase === 'hold') {
          setPhase('exhale');
          return pace.exhale;
        }
        if (phase === 'exhale') {
          if ((pace.holdAfterExhale ?? 0) > 0) {
            setPhase('holdAfter');
            return pace.holdAfterExhale ?? 4;
          }
          setPhase('inhale');
          setCyclesCompleted((c) => c + 1);
          return pace.inhale;
        }
        setPhase('inhale');
        setCyclesCompleted((c) => c + 1);
        return pace.inhale;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [step, isBreathingActive, phase, pace]);

  // Initialize Canvas background once on Step 3
  useEffect(() => {
    if (step !== 3) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!hasDrawn && !drawingDataUrl) {
      ctx.fillStyle = '#EFF5EF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [step, hasDrawn, drawingDataUrl]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    isDrawingRef.current = true;
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      setDrawingDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#EFF5EF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setDrawingDataUrl('');
  };

  const stepHeader = useMemo(() => {
    switch (step) {
      case 1:
        return { kicker: 'Panic Attack · Step 1 of 4', title: 'Slow your breath' };
      case 2:
        return { kicker: 'Panic Attack · Step 2 of 4', title: '5-4-3-2-1 Grounding' };
      case 3:
        return { kicker: 'Panic Attack · Step 3 of 4', title: 'Quiet canvas' };
      default:
        return { kicker: 'Panic Attack · Step 4 of 4', title: 'Gentle return' };
    }
  }, [step]);

  const phaseLabel =
    phase === 'inhale'
      ? 'Inhale'
      : phase === 'hold' || phase === 'holdAfter'
        ? 'Hold'
        : 'Exhale';

  const circleScale =
    !isBreathingActive
      ? 'scale-95'
      : phase === 'inhale'
        ? 'scale-105'
        : phase === 'hold'
          ? 'scale-105'
          : 'scale-[0.85]';

  const phaseTransitionSec =
    phase === 'inhale' ? pace.inhale : phase === 'exhale' ? pace.exhale : 1;

  const handleCloseOrPause = () => {
    const stepLabels: Record<number, string> = {
      1: 'Resume Panic Step 1 · Breathing',
      2: 'Resume Panic Step 2 · Grounding',
      3: 'Resume Panic Step 3 · Quiet Canvas',
      4: 'Resume Panic Step 4 · Gentle Return',
    };
    onPauseAndClose(step, stepLabels[step] || 'Resume Panic Step 2 · Grounding');
  };

  const handleFinish = () => {
    let finalDrawingUrl = drawingDataUrl;
    if (hasDrawn && !finalDrawingUrl && canvasRef.current) {
      finalDrawingUrl = canvasRef.current.toDataURL('image/png');
    }

    onComplete({
      drawingEntry:
        hasDrawn && finalDrawingUrl
          ? {
              category: 'drawings',
              title: drawingTitle.trim() || `Quiet canvas (${formatShortDate()})`,
              body: closingNote.trim() || 'Drawn during a Panic Attack breathing & grounding session.',
              imageDataUrl: finalDrawingUrl,
            }
          : undefined,
      note: closingNote.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-nw-bg text-nw-on-bg flex flex-col justify-center">
      <div className="min-h-screen md:min-h-[700px] w-full max-w-md mx-auto md:my-6 md:rounded-2xl md:bg-nw-surface md:border md:border-nw-outline-variant px-5 py-6 md:p-7 flex flex-col justify-between gap-5">
        {/* Overlay Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-nw-primary">{stepHeader.kicker}</span>
            <h1 className="font-headline text-headline-lg text-nw-on-surface">
              {stepHeader.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleCloseOrPause}
            aria-label="Pause and close Panic Attack tool"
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
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        {/* 4-Step Progress Bar */}
        <div className="grid grid-cols-4 gap-2" aria-label="Tool progress">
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

        {/* STEP 1: BREATHING */}
        {step === 1 && (
          <main className="flex flex-col items-center gap-6 my-auto">
            {/* Breathing Circle */}
            <button
              type="button"
              onClick={() => setIsBreathingActive((a) => !a)}
              aria-label={isBreathingActive ? 'Pause breathing guide' : 'Resume breathing guide'}
              className="relative w-56 h-56 flex items-center justify-center focus:outline-none"
            >
              <div
                className={`w-48 h-48 rounded-full bg-nw-primary-container border-2 border-nw-primary flex flex-col items-center justify-center gap-1 transition-transform ease-in-out ${circleScale}`}
                style={{ transitionDuration: `${Math.min(phaseTransitionSec, 8)}s` }}
              >
                <span className="font-headline text-headline-md text-nw-on-primary-container">
                  {isBreathingActive ? phaseLabel : 'Paused'}
                </span>
                <span className="font-label text-label-sm text-nw-on-primary-container tabular-nums">
                  {isBreathingActive
                    ? `${secondsLeft} ${secondsLeft === 1 ? 'second' : 'seconds'}`
                    : 'Tap to resume'}
                </span>
              </div>
            </button>

            {cyclesCompleted > 0 && (
              <span className="font-label text-label-sm text-nw-on-surface-variant tabular-nums">
                {cyclesCompleted} {cyclesCompleted === 1 ? 'cycle' : 'cycles'} completed
              </span>
            )}

            {/* Pattern Selector Pills */}
            <section className="w-full flex flex-col gap-2 items-center">
              <div className="grid grid-cols-3 gap-2 w-full">
                {(Object.keys(BREATHING_PRESETS) as BreathingPatternId[]).map((key) => {
                  const active = pace.pattern === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectPattern(key)}
                      className={`rounded-[28px] py-2 min-h-[40px] font-label text-label-sm transition-colors whitespace-nowrap px-2 ${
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

              {/* Optional timing tucked away to avoid panic-time overwhelm */}
              <details className="w-full">
                <summary className="font-label text-label-sm text-nw-on-surface-variant text-center cursor-pointer py-2 list-none hover:text-nw-primary">
                  Adjust pace &amp; cycles
                </summary>
                <div className="bg-nw-surface-low rounded-2xl p-4 flex flex-col gap-3 mt-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="inhale-range"
                      className="font-label text-label-sm text-nw-on-surface"
                    >
                      Inhale
                    </label>
                    <span className="font-label text-label-sm text-nw-primary tabular-nums">
                      {pace.inhale}s
                    </span>
                  </div>
                  <input
                    id="inhale-range"
                    type="range"
                    min={2}
                    max={8}
                    value={pace.inhale}
                    onChange={(e) => updateCustomSlider('inhale', Number(e.target.value))}
                    className="w-full accent-nw-primary"
                  />

                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="hold-range"
                      className="font-label text-label-sm text-nw-on-surface"
                    >
                      Hold
                    </label>
                    <span className="font-label text-label-sm text-nw-primary tabular-nums">
                      {pace.hold}s
                    </span>
                  </div>
                  <input
                    id="hold-range"
                    type="range"
                    min={0}
                    max={10}
                    value={pace.hold}
                    onChange={(e) => updateCustomSlider('hold', Number(e.target.value))}
                    className="w-full accent-nw-primary"
                  />

                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="exhale-range"
                      className="font-label text-label-sm text-nw-on-surface"
                    >
                      Exhale
                    </label>
                    <span className="font-label text-label-sm text-nw-primary tabular-nums">
                      {pace.exhale}s
                    </span>
                  </div>
                  <input
                    id="exhale-range"
                    type="range"
                    min={2}
                    max={12}
                    value={pace.exhale}
                    onChange={(e) => updateCustomSlider('exhale', Number(e.target.value))}
                    className="w-full accent-nw-primary"
                  />
                </div>
              </details>
            </section>
          </main>
        )}

        {/* STEP 2: 5-4-3-2-1 GROUNDING */}
        {step === 2 && (
          <main className="flex flex-col gap-3 my-auto">
            <p className="font-body text-body-md text-nw-on-surface-variant">
              Tap each sense softly as you notice it. No rush.
            </p>
            <div className="flex flex-col gap-2.5">
              {GROUNDING_STEPS.map((item) => {
                const done = !!checkedGrounding[item.count];
                return (
                  <button
                    key={item.count}
                    type="button"
                    onClick={() =>
                      setCheckedGrounding((prev) => ({ ...prev, [item.count]: !prev[item.count] }))
                    }
                    className={`w-full p-3.5 rounded-2xl flex items-center gap-3 text-left transition-colors ${
                      done
                        ? 'bg-nw-primary-container/50 text-nw-on-surface'
                        : 'bg-nw-surface-low text-nw-on-surface hover:bg-nw-surface-container'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-headline text-title-sm tabular-nums shrink-0 ${
                        done
                          ? 'bg-nw-primary text-nw-on-primary'
                          : 'bg-nw-surface text-nw-primary border border-nw-outline-variant'
                      }`}
                    >
                      {item.count}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-title text-title-sm">{item.sense}</span>
                      <span className="font-body text-body-md text-nw-on-surface-variant">
                        {item.prompt}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </main>
        )}

        {/* STEP 3: QUIET CANVAS */}
        {step === 3 && (
          <main className="flex flex-col gap-3 my-auto">
            <p className="font-body text-body-md text-nw-on-surface-variant">
              Draw what the feeling looks like—shapes, waves, or lines. Saved privately to your
              Diary.
            </p>

            <input
              type="text"
              aria-label="Title for your drawing"
              placeholder="Title this drawing (optional)"
              value={drawingTitle}
              onChange={(e) => setDrawingTitle(e.target.value)}
              className="w-full rounded-xl bg-nw-surface-low border-0 px-3.5 py-2.5 font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary"
            />

            <div className="rounded-2xl overflow-hidden border border-nw-outline-variant bg-[#EFF5EF] touch-none">
              <canvas
                ref={canvasRef}
                width={380}
                height={240}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-56 cursor-crosshair block"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {INK_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.color}
                    type="button"
                    aria-label={`Select ${swatch.label} ink`}
                    onClick={() => setBrushColor(swatch.color)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${
                      brushColor === swatch.color
                        ? 'border-nw-on-surface scale-110'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: swatch.color }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBrushSize((s) => (s === 4 ? 8 : 4))}
                  className="px-3 py-1.5 rounded-[28px] bg-nw-surface-low text-nw-on-surface font-label text-label-sm hover:bg-nw-surface-container"
                >
                  {brushSize === 4 ? 'Fine' : 'Soft'}
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="px-3 py-1.5 rounded-[28px] bg-nw-surface-low text-nw-on-surface-variant font-label text-label-sm hover:bg-nw-surface-container"
                >
                  Clear
                </button>
              </div>
            </div>
          </main>
        )}

        {/* STEP 4: GENTLE CLOSING */}
        {step === 4 && (
          <main className="flex flex-col gap-5 my-auto">
            <div className="rounded-2xl bg-nw-surface-low p-5 flex flex-col gap-3">
              <span className="font-label text-label-sm text-nw-primary">Quran 3:173</span>
              <p dir="rtl" lang="ar" className="font-arabic text-arabic-ayah text-nw-on-surface text-right">
                حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ
              </p>
              <p className="font-body text-body-md text-nw-on-surface-variant">
                &quot;Sufficient for us is Allah, and He is the best Disposer of affairs.&quot;
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="panic-closing-note"
                className="font-label text-label-sm text-nw-on-surface-variant"
              >
                Optional note for your future self
              </label>
              <textarea
                id="panic-closing-note"
                rows={3}
                placeholder="How does your chest feel now compared to 3 minutes ago?"
                value={closingNote}
                onChange={(e) => setClosingNote(e.target.value)}
                className="w-full rounded-2xl bg-nw-surface-low border-0 p-3.5 font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:ring-2 focus:ring-nw-primary resize-none"
              />
            </div>
          </main>
        )}

        {/* Bottom Step Action */}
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
              className="flex-1 inline-flex items-center justify-center rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-3 min-h-[48px] hover:opacity-90 font-label text-label-lg"
            >
              {step === 1
                ? "I'm ready for grounding"
                : step === 2
                  ? 'Open quiet canvas'
                  : hasDrawn
                    ? 'Save canvas & continue'
                    : 'Skip canvas & continue'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 inline-flex items-center justify-center rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-3 min-h-[48px] hover:opacity-90 font-label text-label-lg"
            >
              Return to Sanctuary (+25 pts)
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
