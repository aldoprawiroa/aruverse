import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bookmark, Users, Monitor, Smartphone, RotateCcw } from 'lucide-react';
import {
  ALL_VIBES,
  CATEGORY_LABELS,
  DEVICE_FIT_FILTER_LABELS,
  VIBE_LABELS,
  type DeviceFit,
  type ExperienceCategory,
  type ExperienceVibe,
} from '../data/experiences';
import type { CatalogCounts, FilterCriteria, SortOption } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';

interface MobileFilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: Omit<FilterCriteria, 'favoriteIds'>;
  counts: CatalogCounts;
  favoriteCount: number;
  resultCount: number;
  onUpdateFilters: (patch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => void;
  onToggleVibe: (vibe: ExperienceVibe) => void;
  onResetFilters: () => void;
}

const CATEGORIES: Array<'all' | ExperienceCategory> = [
  'all',
  'games',
  'simulations',
  'toys',
  'sandboxes',
];

const DEVICE_OPTIONS: Array<'all' | DeviceFit> = [
  'all',
  'pc-recommended',
  'cross-platform',
  'mobile-first',
];

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'az', label: 'A-Z' },
];

/**
 * Thumb-friendly Mobile Filter Bottom Sheet (< 768px).
 * Consolidates Sort, Saved Only, Category, multi-select Vibes, Device Fit,
 * and Multiplayer Only inside a clean max-h-[85dvh] sheet with a safe-area sticky footer.
 */
export const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({
  open,
  onClose,
  filters,
  counts,
  favoriteCount,
  resultCount,
  onUpdateFilters,
  onToggleVibe,
  onResetFilters,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm md:hidden"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-sheet-title"
            data-testid="mobile-filter-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[85dvh] flex flex-col rounded-t-3xl bg-[#0e0e13] border-t border-white/[0.12] shadow-2xl overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="shrink-0 pt-2.5 pb-1 flex justify-center" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="shrink-0 px-5 pb-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <h2
                  id="mobile-filter-sheet-title"
                  className="font-display text-lg font-bold text-white"
                >
                  Filter Library
                </h2>
                <p className="text-xs font-mono text-zinc-500 tabular-nums">
                  {resultCount} matching {resultCount === 1 ? 'exhibit' : 'exhibits'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onClose();
                }}
                aria-label="Close filter sheet"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Facets */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-5">
              {/* Quick Switches: Saved & Multiplayer */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onUpdateFilters({ favoritesOnly: !filters.favoritesOnly });
                  }}
                  aria-pressed={filters.favoritesOnly}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    filters.favoritesOnly
                      ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                      : 'bg-[#15151c] text-zinc-200 border-white/[0.08]'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${filters.favoritesOnly ? 'fill-zinc-950' : ''}`} />
                  <span>Saved ({favoriteCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onUpdateFilters({ multiplayerOnly: !filters.multiplayerOnly });
                  }}
                  aria-pressed={filters.multiplayerOnly}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    filters.multiplayerOnly
                      ? 'bg-amber-400/20 text-amber-200 border-amber-400/45 font-semibold'
                      : 'bg-[#15151c] text-zinc-200 border-white/[0.08]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Multiplayer ({counts.multiplayer})</span>
                </button>
              </div>

              {/* Category */}
              <div>
                <p className="text-xs font-mono text-zinc-400 mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const selected = filters.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onUpdateFilters({ category: cat });
                        }}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                            : 'bg-[#15151c] text-zinc-300 border-white/[0.08]'
                        }`}
                      >
                        <span>{CATEGORY_LABELS[cat]}</span>
                        <span className="font-mono text-[11px] tabular-nums opacity-65">
                          {counts[cat]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vibes (Multi-Select) */}
              <div>
                <p className="text-xs font-mono text-zinc-400 mb-2">
                  Vibe (Select one or more)
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_VIBES.map((vibe) => {
                    const selected = filters.vibes.includes(vibe);
                    return (
                      <button
                        key={vibe}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onToggleVibe(vibe);
                        }}
                        aria-pressed={selected}
                        className={`inline-flex items-center min-h-[40px] px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-sky-400/20 text-sky-200 border-sky-400/45 font-semibold'
                            : 'bg-[#15151c] text-zinc-300 border-white/[0.08]'
                        }`}
                      >
                        {VIBE_LABELS[vibe]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Device Fit */}
              <div>
                <p className="text-xs font-mono text-zinc-400 mb-2">Device Fit</p>
                <div className="grid grid-cols-2 gap-2">
                  {DEVICE_OPTIONS.map((opt) => {
                    const selected = filters.deviceFit === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onUpdateFilters({ deviceFit: opt });
                        }}
                        aria-pressed={selected}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                            : 'bg-[#15151c] text-zinc-300 border-white/[0.08]'
                        }`}
                      >
                        {opt === 'pc-recommended' && <Monitor className="w-3.5 h-3.5 shrink-0" />}
                        {opt === 'mobile-first' && <Smartphone className="w-3.5 h-3.5 shrink-0" />}
                        <span>{DEVICE_FIT_FILTER_LABELS[opt]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort Order */}
              <div>
                <p className="text-xs font-mono text-zinc-400 mb-2">Sort Order</p>
                <div className="grid grid-cols-3 gap-2">
                  {SORT_OPTIONS.map((opt) => {
                    const selected = filters.sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onUpdateFilters({ sortBy: opt.value });
                        }}
                        aria-pressed={selected}
                        className={`inline-flex items-center justify-center min-h-[42px] px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                            : 'bg-[#15151c] text-zinc-300 border-white/[0.08]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Safe-Area Sticky Footer CTA */}
            <div
              className="shrink-0 px-5 py-3.5 bg-[#0a0a0f]/95 border-t border-white/[0.08] flex items-center gap-3"
              style={{
                paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onResetFilters();
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 rounded-xl bg-[#15151c] border border-white/[0.1] text-xs font-medium text-zinc-300 hover:text-white cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center min-h-[48px] px-5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                Show {resultCount} {resultCount === 1 ? 'Exhibit' : 'Exhibits'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
