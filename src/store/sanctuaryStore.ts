import { AyahItem, BreathingPatternId, DiaryEntry, DuaItem, SanctuaryState } from '../types';

export const STORAGE_KEY = 'nafs_warrior_sanctuary_v1';

export const AYAHS: AyahItem[] = [
  {
    reference: 'Quran 12:53',
    arabic: 'إِنَّ النَّفْسَ لَأَمَّارَةٌ بِالسُّوءِ إِلَّا مَا رَحِمَ رَبِّي',
    translation:
      '"Indeed, the nafs is a persistent enjoiner of evil, except those upon which my Lord has mercy."',
  },
  {
    reference: 'Quran 94:5–6',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: '"For indeed, with hardship will be ease. Indeed, with hardship will be ease."',
  },
  {
    reference: 'Quran 13:28',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: '"Unquestionably, by the remembrance of Allah do hearts find rest."',
  },
  {
    reference: 'Quran 39:53',
    arabic: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    translation:
      '"Say, O My servants who have transgressed against themselves, do not despair of the mercy of Allah."',
  },
];

export const NAFS_DUAS: DuaItem[] = [
  {
    reference: 'Sahih Muslim 2722',
    arabic: 'اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا، وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا، أَنْتَ وَلِيُّهَا وَمَوْلَاهَا',
    translation:
      '"O Allah, grant my nafs its taqwa and purify it, for You are the Best of those who purify it. You are its Guardian and Master."',
  },
  {
    reference: 'Sunan Abi Dawud 1555',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    translation:
      '"O Ever-Living, O Sustainer, in Your mercy I seek relief. Rectify all of my affairs and do not leave me to my nafs for the blink of an eye."',
  },
];

export const BREATHING_PRESETS: Record<
  BreathingPatternId,
  { label: string; inhale: number; hold: number; exhale: number; holdAfterExhale: number }
> = {
  '4-7-8': {
    label: '4-7-8',
    inhale: 4,
    hold: 7,
    exhale: 8,
    holdAfterExhale: 0,
  },
  box: {
    label: 'Box (4-4-4)',
    inhale: 4,
    hold: 4,
    exhale: 4,
    holdAfterExhale: 4,
  },
  coherence: {
    label: 'Coherence',
    inhale: 5,
    hold: 0,
    exhale: 5,
    holdAfterExhale: 0,
  },
};

export interface SanctuaryTier {
  tier: number;
  name: string;
  minPoints: number;
  nextPoints: number | null;
  nextName: string | null;
}

export const SANCTUARY_TIERS: SanctuaryTier[] = [
  { tier: 1, name: 'Foundation', minPoints: 0, nextPoints: 120, nextName: 'Walls' },
  { tier: 2, name: 'Walls', minPoints: 120, nextPoints: 260, nextName: 'Roof' },
  { tier: 3, name: 'Roof', minPoints: 260, nextPoints: 450, nextName: 'Garden' },
  { tier: 4, name: 'Garden', minPoints: 450, nextPoints: 700, nextName: 'Oasis' },
  { tier: 5, name: 'Oasis', minPoints: 700, nextPoints: null, nextName: null },
];

export function getSanctuaryTier(points: number) {
  let current = SANCTUARY_TIERS[0];
  for (const tier of SANCTUARY_TIERS) {
    if (points >= tier.minPoints) {
      current = tier;
    }
  }
  const progressPercent = current.nextPoints
    ? Math.min(
        100,
        Math.max(
          8,
          Math.round(((points - current.minPoints) / (current.nextPoints - current.minPoints)) * 100)
        )
      )
    : 100;
  const pointsRemaining = current.nextPoints ? Math.max(0, current.nextPoints - points) : 0;
  return {
    ...current,
    progressPercent,
    pointsRemaining,
  };
}

export function formatShortDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const DEFAULT_ENTRIES: DiaryEntry[] = [
  {
    id: 'entry-excuse-1',
    category: 'excuses',
    title: '"I\'m too stressed"',
    body: 'Reframed: Stress asks for rest and wudu, not another weight on my heart.',
    createdAt: '2026-12-09T21:15:00.000Z',
    dateLabel: 'Dec 9',
  },
  {
    id: 'entry-excuse-2',
    category: 'excuses',
    title: '"Just this once"',
    body: 'Learned: "Just once" is how the nafs hides the cost of tomorrow morning\'s heaviness.',
    createdAt: '2026-12-07T22:40:00.000Z',
    dateLabel: 'Dec 7',
  },
  {
    id: 'entry-excuse-3',
    category: 'excuses',
    title: '"I\'ll start tomorrow"',
    body: 'Action: Made two rak\'ahs of wudu and went to sleep early instead of negotiating.',
    createdAt: '2026-12-04T23:05:00.000Z',
    dateLabel: 'Dec 4',
  },
  {
    id: 'entry-urge-1',
    category: 'urges',
    title: 'Late-night scrolling pause',
    body: 'Paused for 3 breaths. Triggered by fatigue after work. Stepped into the kitchen for cold water and left phone on the counter.',
    createdAt: '2026-12-08T23:20:00.000Z',
    dateLabel: 'Dec 8',
    trigger: 'Fatigue',
    intensity: 3,
  },
  {
    id: 'entry-urge-2',
    category: 'urges',
    title: 'Afternoon restlessness',
    body: 'Recognized boredom masquerading as urgency. Walked outside for five minutes of fresh air before Asr.',
    createdAt: '2026-12-06T15:45:00.000Z',
    dateLabel: 'Dec 6',
    trigger: 'Boredom',
    intensity: 2,
  },
  {
    id: 'entry-action-1',
    category: 'action-plan',
    title: 'Leave phone outside bedroom after Isha',
    body: 'Plug charger in the hallway outlet before starting evening adhkar.',
    createdAt: '2026-12-09T19:00:00.000Z',
    dateLabel: 'Dec 9',
    completed: false,
  },
  {
    id: 'entry-action-2',
    category: 'action-plan',
    title: 'Make fresh wudu when stress spikes',
    body: 'Cool water resets the nervous system and interrupts autopilot.',
    createdAt: '2026-12-05T18:30:00.000Z',
    dateLabel: 'Dec 5',
    completed: true,
  },
];

export const INITIAL_STATE: SanctuaryState = {
  hasCompletedOnboarding: false,
  userName: 'Amina',
  userEmail: '',
  intention: 'Evening calm & digital discipline',
  darkMode: false,
  streakDays: 14,
  points: 340,
  todaysFocus: 'Leave phone charging outside the bedroom after Isha.',
  todaysFocusDone: false,
  weekRhythm: [
    { label: 'M', fullLabel: 'Monday', checked: true },
    { label: 'T', fullLabel: 'Tuesday', checked: true },
    { label: 'W', fullLabel: 'Wednesday', checked: true },
    { label: 'T', fullLabel: 'Thursday', checked: true },
    { label: 'F', fullLabel: 'Friday', checked: false, isToday: true },
    { label: 'S', fullLabel: 'Saturday', checked: false },
    { label: 'S', fullLabel: 'Sunday', checked: false },
  ],
  pausedSession: {
    tool: 'panic',
    step: 2,
    label: 'Resume Panic Step 2 · Grounding',
  },
  breathingPace: {
    pattern: '4-7-8',
    inhale: 4,
    hold: 7,
    exhale: 8,
    holdAfterExhale: 0,
  },
  sessionCounts: {
    panic: 6,
    urge: 11,
    excuse: 9,
  },
  entries: DEFAULT_ENTRIES,
  feedbackNotes: [],
};

export function loadSanctuaryState(): SanctuaryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<SanctuaryState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      breathingPace: {
        ...INITIAL_STATE.breathingPace,
        ...(parsed.breathingPace || {}),
      },
      sessionCounts: {
        ...INITIAL_STATE.sessionCounts,
        ...(parsed.sessionCounts || {}),
      },
      entries: Array.isArray(parsed.entries) ? parsed.entries : INITIAL_STATE.entries,
      weekRhythm: Array.isArray(parsed.weekRhythm) ? parsed.weekRhythm : INITIAL_STATE.weekRhythm,
      feedbackNotes: Array.isArray(parsed.feedbackNotes) ? parsed.feedbackNotes : [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveSanctuaryState(state: SanctuaryState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
