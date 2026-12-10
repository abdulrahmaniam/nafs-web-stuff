import React, { useMemo, useState } from 'react';
import { DiaryCategory, DiaryEntry, TabId } from '../types';

interface DiaryViewProps {
  entries: DiaryEntry[];
  onAddEntry: (entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'dateLabel'>) => void;
  onToggleActionCompleted: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenPanicCanvas: () => void;
}

const CATEGORIES: { id: DiaryCategory; label: string }[] = [
  { id: 'excuses', label: 'Excuses' },
  { id: 'drawings', label: 'Panic drawings' },
  { id: 'urges', label: 'Urges' },
  { id: 'action-plan', label: 'Action Plan' },
];

type SortOrder = 'newest' | 'oldest' | 'az';

export function DiaryView({
  entries,
  onAddEntry,
  onToggleActionCompleted,
  onDeleteEntry,
  onNavigateTab,
  onOpenPanicCanvas,
}: DiaryViewProps) {
  const [activeCategory, setActiveCategory] = useState<DiaryCategory>('excuses');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [showComposer, setShowComposer] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  // Composer state
  const [newCategory, setNewCategory] = useState<DiaryCategory>('excuses');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (entry.category !== activeCategory) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.body.toLowerCase().includes(q) ||
        (entry.trigger && entry.trigger.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'az') {
        return a.title.localeCompare(b.title);
      }
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [entries, activeCategory, searchQuery, sortOrder]);

  const handleOpenComposer = () => {
    setNewCategory(activeCategory === 'drawings' ? 'excuses' : activeCategory);
    setNewTitle('');
    setNewBody('');
    setShowComposer(true);
  };

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newBody.trim()) return;
    onAddEntry({
      category: newCategory,
      title: newTitle.trim() || 'Quiet note',
      body: newBody.trim() || 'Recorded quietly in Sanctuary.',
      completed: newCategory === 'action-plan' ? false : undefined,
    });
    setActiveCategory(newCategory);
    setShowComposer(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-headline text-headline-lg text-nw-on-surface">Diary</h1>
        <button
          type="button"
          onClick={handleOpenComposer}
          className="inline-flex items-center justify-center gap-1.5 rounded-[28px] bg-nw-primary text-nw-on-primary px-4 py-2 min-h-[40px] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="font-label text-label-sm">Quick note</span>
        </button>
      </header>

      <main className="flex flex-col gap-4">
        {/* Four Horizontal Tab Pills */}
        <div className="flex flex-col gap-3">
          <div
            role="tablist"
            aria-label="Diary categories"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 rounded-[28px] px-4 py-2 min-h-[40px] font-label text-label-sm whitespace-nowrap transition-colors ${
                    selected
                      ? 'bg-nw-primary text-nw-on-primary'
                      : 'bg-nw-surface border border-nw-outline-variant text-nw-on-surface-variant hover:bg-nw-surface-low'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search Input + Sort */}
          <div className="flex items-center gap-2">
            <input
              type="search"
              placeholder="Search entries..."
              aria-label="Search diary entries"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 rounded-[28px] bg-nw-surface border-0 px-4 py-2 min-h-[44px] font-body text-body-md text-nw-on-surface placeholder:text-nw-on-surface-variant focus:ring-2 focus:ring-nw-primary"
            />
            <select
              aria-label="Sort entries"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="rounded-[28px] bg-nw-surface border-0 px-3.5 py-2 min-h-[44px] font-label text-label-sm text-nw-on-surface focus:ring-2 focus:ring-nw-primary"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="az">A–Z</option>
            </select>
          </div>

          {/* Airy Apple-Notes-style Entry List */}
          <div role="tabpanel" className="bg-nw-surface rounded-2xl divide-y divide-nw-outline-variant">
            {filteredEntries.length === 0 ? (
              <div className="p-6 flex flex-col items-center text-center gap-3">
                <p className="font-body text-body-md text-nw-on-surface-variant">
                  {activeCategory === 'drawings'
                    ? 'No quiet canvas drawings saved yet. Whenever anxiety rises, you can sketch it out in Step 3 of the Panic Attack tool.'
                    : 'No entries match this filter yet.'}
                </p>
                {activeCategory === 'drawings' ? (
                  <button
                    type="button"
                    onClick={onOpenPanicCanvas}
                    className="rounded-[28px] bg-nw-surface-low text-nw-primary px-4 py-2 min-h-[40px] font-label text-label-sm hover:bg-nw-surface-container"
                  >
                    Open quiet canvas
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenComposer}
                    className="rounded-[28px] bg-nw-surface-low text-nw-primary px-4 py-2 min-h-[40px] font-label text-label-sm hover:bg-nw-surface-container"
                  >
                    Write a note
                  </button>
                )}
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="p-4 flex flex-col gap-1.5 hover:bg-nw-surface-low/60 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 flex-1">
                      {entry.category === 'action-plan' && (
                        <button
                          type="button"
                          onClick={() => onToggleActionCompleted(entry.id)}
                          aria-label={
                            entry.completed ? 'Mark action incomplete' : 'Mark action complete'
                          }
                          className={`mt-0.5 w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                            entry.completed
                              ? 'bg-nw-primary border-nw-primary text-nw-on-primary'
                              : 'border-nw-primary'
                          }`}
                        >
                          {entry.completed && (
                            <svg
                              className="w-3 h-3"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedEntry(entry)}
                        className="text-left flex-1"
                      >
                        <h2
                          className={`font-title text-title-sm ${
                            entry.completed
                              ? 'line-through text-nw-on-surface-variant'
                              : 'text-nw-on-surface'
                          }`}
                        >
                          {entry.title}
                        </h2>
                      </button>
                    </div>

                    <span className="font-label text-label-sm text-nw-on-surface-variant whitespace-nowrap shrink-0">
                      {entry.dateLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedEntry(entry)}
                    className="text-left flex flex-col gap-2"
                  >
                    <p className="font-body text-body-md text-nw-on-surface-variant text-pretty">
                      {entry.body}
                    </p>
                    {entry.imageDataUrl && (
                      <div className="rounded-xl overflow-hidden border border-nw-outline-variant bg-[#EFF5EF] max-w-xs">
                        <img
                          src={entry.imageDataUrl}
                          alt={entry.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-32 object-contain"
                        />
                      </div>
                    )}
                  </button>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Local-only privacy reassurance */}
        <p className="font-label text-label-sm text-nw-on-surface-variant text-center pt-1">
          Stored locally on this device only.{' '}
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="text-nw-primary hover:underline"
          >
            Export JSON anytime in Settings.
          </button>
        </p>
      </main>

      {/* Quick Note Composer Modal */}
      {showComposer && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-nw-on-surface/45 px-0 md:px-5"
          role="dialog"
          aria-modal="true"
          aria-label="New diary note"
        >
          <div className="w-full max-w-md bg-nw-surface border-t md:border border-nw-outline-variant rounded-t-2xl md:rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-nw-on-surface">Quick note</h2>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                aria-label="Close note composer"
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

            <form onSubmit={handleCreateEntry} className="flex flex-col gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORIES.filter((c) => c.id !== 'drawings').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewCategory(cat.id)}
                    className={`shrink-0 rounded-[28px] px-3.5 py-1.5 min-h-[36px] font-label text-label-sm ${
                      newCategory === cat.id
                        ? 'bg-nw-primary text-nw-on-primary'
                        : 'bg-nw-surface-low text-nw-on-surface-variant'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder={
                  newCategory === 'excuses'
                    ? 'Excuse or thought (e.g., "Just this once")'
                    : newCategory === 'action-plan'
                      ? 'Small protective habit...'
                      : 'Title or trigger...'
                }
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl bg-nw-surface-low border-0 px-3.5 py-2.5 min-h-[44px] font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary"
              />

              <textarea
                rows={3}
                placeholder="Write gently and honestly..."
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                className="w-full rounded-xl bg-nw-surface-low border-0 p-3.5 font-body text-body-md text-nw-on-surface focus:ring-2 focus:ring-nw-primary resize-none"
              />

              <button
                type="submit"
                className="w-full rounded-[28px] bg-nw-primary text-nw-on-primary py-3 min-h-[48px] font-label text-label-lg hover:opacity-90"
              >
                Save locally
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nw-on-surface/45 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Diary entry detail"
        >
          <div className="w-full max-w-md bg-nw-surface border border-nw-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-label-sm text-nw-primary">
                  {selectedEntry.dateLabel}
                </span>
                <h2 className="font-headline text-headline-md text-nw-on-surface mt-0.5">
                  {selectedEntry.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                aria-label="Close entry"
                className="w-10 h-10 rounded-full flex items-center justify-center text-nw-on-surface-variant hover:bg-nw-surface-low shrink-0"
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

            {selectedEntry.imageDataUrl && (
              <div className="rounded-xl overflow-hidden border border-nw-outline-variant bg-[#EFF5EF]">
                <img
                  src={selectedEntry.imageDataUrl}
                  alt={selectedEntry.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-60 object-contain"
                />
              </div>
            )}

            <p className="font-body text-body-md text-nw-on-surface-variant whitespace-pre-wrap">
              {selectedEntry.body}
            </p>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteEntry(selectedEntry.id);
                  setSelectedEntry(null);
                }}
                className="rounded-[28px] px-4 py-2 min-h-[44px] font-label text-label-sm text-nw-error hover:bg-nw-surface-low"
              >
                Delete entry
              </button>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="rounded-[28px] bg-nw-primary text-nw-on-primary px-6 py-2 min-h-[44px] font-label text-label-lg"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
