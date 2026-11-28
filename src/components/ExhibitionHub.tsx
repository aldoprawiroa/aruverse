import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  Users,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  Play,
} from 'lucide-react';
import {
  EXPERIENCES,
  CATEGORY_LABELS,
  type ExperienceCategory,
  type ExperienceEntry,
} from '../data/experiences';
import { filterExperiences, getCatalogCounts } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';
import { ExhibitArtwork } from './ExhibitArtwork';

interface ExhibitionHubProps {
  onSelectExperience: (item: ExperienceEntry) => void;
  onActiveExperienceChange: (item: ExperienceEntry) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const FILTER_ORDER: Array<'all' | ExperienceCategory> = [
  'all',
  'games',
  'simulations',
  'toys',
  'sandboxes',
];

/**
 * Phase 2: Interactive Museum Showcase Hub.
 * Editorial Featured Spotlight Banner, safe-area aware Filter and Search bar,
 * scalable 11-work Exhibition Catalog Grid with gameplay screenshots, and Upcoming Lab Notes.
 */
export const ExhibitionHub: React.FC<ExhibitionHubProps> = ({
  onSelectExperience,
  onActiveExperienceChange,
  searchInputRef,
}) => {
  const featuredItems = useMemo(
    () => EXPERIENCES.filter((e) => e.status === 'playable' && e.featured),
    []
  );
  const upcomingItems = useMemo(
    () => EXPERIENCES.filter((e) => e.status === 'coming-soon'),
    []
  );
  const counts = useMemo(() => getCatalogCounts(EXPERIENCES), []);

  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [category, setCategory] = useState<'all' | ExperienceCategory>('all');
  const [multiplayerOnly, setMultiplayerOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedBlueprintId, setExpandedBlueprintId] = useState<string | null>(null);
  const lastHoveredIdRef = useRef<string | null>(null);

  const activeSpotlight = featuredItems[spotlightIndex] ?? featuredItems[0];

  const filteredExperiences = useMemo(
    () =>
      filterExperiences(EXPERIENCES, {
        category,
        multiplayerOnly,
        searchQuery,
      }),
    [category, multiplayerOnly, searchQuery]
  );

  // Sync adaptive ambient aura lighting with the current spotlight exhibit
  useEffect(() => {
    if (activeSpotlight) {
      onActiveExperienceChange(activeSpotlight);
    }
  }, [activeSpotlight, onActiveExperienceChange]);

  // Global keyboard shortcuts: `/` or `Cmd+K` / `Ctrl+K` focuses search cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchInputRef]);

  const stepSpotlight = (delta: number) => {
    uiSound.playHover();
    setSpotlightIndex((prev) => (prev + delta + featuredItems.length) % featuredItems.length);
  };

  const resetFilters = () => {
    uiSound.playClick();
    setCategory('all');
    setMultiplayerOnly(false);
    setSearchQuery('');
  };

  const hasActiveFilters = category !== 'all' || multiplayerOnly || searchQuery.trim().length > 0;

  return (
    <main
      className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-7 pb-16 overflow-x-clip"
      style={{
        paddingBottom: 'max(4rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* 1. EDITORIAL FEATURED SPOTLIGHT BANNER */}
      {activeSpotlight && (
        <section aria-label="Featured Exhibit Spotlight" className="mb-6 sm:mb-8">
          <div
            className="relative rounded-2xl bg-[#0e0e13]/92 border border-white/[0.08] overflow-hidden transition-colors duration-500"
            style={{
              boxShadow: `0 22px 60px rgba(0,0,0,0.55), 0 0 70px -28px ${activeSpotlight.auraColor}`,
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpotlight.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 md:grid-cols-12 items-stretch"
              >
                {/* Visual Artwork Stage */}
                <div className="md:col-span-5 relative h-[185px] sm:h-[215px] md:h-auto md:min-h-[260px] overflow-hidden border-b md:border-b-0 md:border-r border-white/[0.08]">
                  <ExhibitArtwork item={activeSpotlight} variant="spotlight" className="h-full" />
                  <div className="absolute top-3 left-3 font-mono text-[11px] tracking-wider px-2.5 py-1 rounded-md bg-[#07070a]/82 border border-white/[0.12] text-zinc-200">
                    Curated Spotlight · {String(spotlightIndex + 1).padStart(2, '0')}/
                    {String(featuredItems.length).padStart(2, '0')}
                  </div>
                </div>

                {/* Editorial Dossier */}
                <div className="md:col-span-7 p-5 sm:p-6 lg:px-7 lg:py-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono">
                      <span style={{ color: activeSpotlight.accentColor }}>
                        {CATEGORY_LABELS[activeSpotlight.category]}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-300">{activeSpotlight.modeBadge}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-500">{activeSpotlight.genre}</span>
                    </div>

                    <h1
                      className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-[1.1]"
                      style={{ textWrap: 'balance' }}
                    >
                      {activeSpotlight.title}
                    </h1>

                    <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2 max-w-2xl">
                      {activeSpotlight.description}
                    </p>

                    <p className="hidden sm:block mt-3 font-mono text-[11px] text-zinc-500 truncate">
                      {activeSpotlight.tags.join(' · ')}
                    </p>
                  </div>

                  {/* Primary Action & Spotlight Switcher */}
                  <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        uiSound.playSwoosh();
                        onSelectExperience(activeSpotlight);
                      }}
                      onMouseEnter={() => uiSound.playHover()}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Play className="w-3.5 h-3.5 fill-zinc-950" />
                      <span>Inspect &amp; Launch</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepSpotlight(-1)}
                        aria-label="Previous featured exhibit"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div className="hidden sm:flex items-center gap-1 px-1" role="tablist" aria-label="Featured exhibits">
                        {featuredItems.map((feat, i) => {
                          const isCurrent = i === spotlightIndex;
                          return (
                            <button
                              key={feat.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              aria-label={`Spotlight ${feat.shortTitle}`}
                              onClick={() => {
                                uiSound.playHover();
                                setSpotlightIndex(i);
                              }}
                              className="inline-flex items-center justify-center h-[36px] px-1 cursor-pointer"
                            >
                              <span
                                className="block h-1.5 rounded-full transition-all duration-200"
                                style={{
                                  width: isCurrent ? '22px' : '6px',
                                  backgroundColor: isCurrent ? feat.accentColor : 'rgba(255,255,255,0.2)',
                                }}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => stepSpotlight(1)}
                        aria-label="Next featured exhibit"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* 2. SAFE-AREA STICKY FILTER & SEARCH BAR */}
      <section
        aria-label="Filter and search archive"
        className="sticky-filter-bar z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 mb-5 bg-[#07070a]/92 backdrop-blur-md border-y border-white/[0.07]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Filter Rail with Mobile Right-Edge Scroll Fade Hint */}
          <div className="relative min-w-0 flex-1">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-8 lg:pr-0 pb-0.5 lg:pb-0">
              {FILTER_ORDER.map((cat) => {
                const isSelected = category === cat;
                const count = counts[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      setCategory(cat);
                    }}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isSelected
                        ? 'bg-zinc-100 text-zinc-950 font-semibold'
                        : 'bg-[#0e0e13] text-zinc-300 hover:text-white hover:bg-[#15151c] border border-white/[0.08]'
                    }`}
                  >
                    <span>{CATEGORY_LABELS[cat]}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isSelected ? 'text-zinc-600' : 'text-zinc-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}

              <span aria-hidden="true" className="hidden sm:inline-block w-px h-5 bg-white/[0.09] mx-1 shrink-0" />

              {/* Multiplayer Only Toggle */}
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setMultiplayerOnly((prev) => !prev);
                }}
                aria-pressed={multiplayerOnly}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  multiplayerOnly
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/45 font-semibold'
                    : 'bg-[#0e0e13] text-zinc-300 hover:text-white hover:bg-[#15151c] border border-white/[0.08]'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Multiplayer Only</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">{counts.multiplayer}</span>
              </button>
            </div>

            {/* Subtle right-edge fade mask on mobile/tablet signaling swipeable filters */}
            <div
              aria-hidden="true"
              className="pointer-events-none lg:hidden absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#07070a] via-[#07070a]/70 to-transparent"
            />
          </div>

          {/* Balanced Search Input (full-width on mobile, neat right-aligned on desktop) */}
          <div className="relative w-full lg:w-[300px] shrink-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search worlds, tags, genres..."
              aria-label="Search experiences by title, genre, category, or tags"
              className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-lg bg-[#0e0e13] border border-white/[0.09] focus:border-white/30 focus:outline-none text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-md text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. SCALABLE EXHIBITION CATALOG GRID (11 PLAYABLE WORKS) */}
      <section aria-label="Exhibition Catalog">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 tabular-nums">
            <span>Showing {filteredExperiences.length} of {counts.all} exhibits</span>
            {hasActiveFilters && (
              <>
                <span aria-hidden="true" className="text-zinc-700">·</span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-zinc-200 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Reset filters
                </button>
              </>
            )}
          </div>
        </div>

        {filteredExperiences.length > 0 ? (
          <div
            data-testid="exhibition-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
          >
            {filteredExperiences.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  uiSound.playSwoosh();
                  onSelectExperience(item);
                }}
                onMouseEnter={() => {
                  if (lastHoveredIdRef.current !== item.id) {
                    lastHoveredIdRef.current = item.id;
                    uiSound.playHover();
                    onActiveExperienceChange(item);
                  }
                }}
                onFocus={() => onActiveExperienceChange(item)}
                aria-label={`${item.title} (${item.modeBadge}): Inspect and launch`}
                className="group text-left rounded-2xl bg-[#0e0e13] border border-white/[0.08] hover:border-white/[0.18] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <div className="w-full">
                  {/* 16:10 Real Gameplay Screenshot Thumbnail */}
                  <div className="relative border-b border-white/[0.07]">
                    <ExhibitArtwork item={item} variant="card" />

                    {/* Subtle Top-Edge Corner Stamps that leave gameplay center unobstructed */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#07070a]/78 border border-white/[0.12] font-mono text-[10px] text-zinc-100 truncate">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span className="truncate">{item.modeBadge}</span>
                      </span>

                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#07070a]/76 border border-white/[0.09] text-zinc-300 shrink-0">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                  </div>

                  {/* Card Body Typography */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-white leading-snug group-hover:text-white transition-colors">
                        {item.title}
                      </h2>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0 mt-0.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>

                    <p
                      className="mt-1 text-xs font-medium truncate"
                      style={{ color: item.accentColor }}
                    >
                      {item.genre}
                    </p>

                    <p className="mt-2 text-xs text-zinc-400 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Subtle Hairline Card Footer */}
                <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
                  <span className="truncate">{item.playerCount}</span>
                  <span className="text-zinc-300 group-hover:text-white shrink-0">Open →</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Clean Empty Search/Filter State */
          <div
            data-testid="empty-catalog-state"
            className="rounded-2xl bg-[#0e0e13] border border-white/[0.08] p-10 text-center"
          >
            <p className="font-display text-lg font-bold text-white">No matching exhibits found</p>
            <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto">
              Try clearing your search term or switching back to all categories to explore the full ARUVERSE archive.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-display font-bold text-sm transition-colors cursor-pointer"
            >
              Show All {counts.all} Exhibits
            </button>
          </div>
        )}
      </section>

      {/* 4. UPCOMING LAB NOTES (SUBTLE BLUEPRINT SHELF) */}
      {upcomingItems.length > 0 && (
        <section aria-label="Upcoming Lab Blueprints" className="mt-12 pt-8 border-t border-white/[0.07]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display text-sm font-bold text-zinc-300 tracking-wide">
              Upcoming Lab Notes
            </h2>
            <span className="font-mono text-[11px] text-zinc-500">
              In-progress blueprints · Tap to inspect notes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingItems.map((bp) => {
              const isExpanded = expandedBlueprintId === bp.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    setExpandedBlueprintId((prev) => (prev === bp.id ? null : bp.id));
                  }}
                  aria-expanded={isExpanded}
                  className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                    isExpanded
                      ? 'bg-[#121218] border-white/20'
                      : 'bg-[#0e0e13]/65 hover:bg-[#121218] border-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-20 h-12 rounded-lg overflow-hidden border border-white/[0.08] shrink-0">
                      <ExhibitArtwork item={bp} variant="spotlight" className="h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-display font-bold text-zinc-200 truncate">
                        <span className="truncate">{bp.title}</span>
                        <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500 truncate">
                        {bp.genre} · {bp.playerCount}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-zinc-500 shrink-0">
                      {isExpanded ? 'Hide' : 'Notes'}
                    </span>
                  </div>

                  {isExpanded && (
                    <p className="mt-3 pt-3 border-t border-white/[0.07] text-xs text-zinc-400 leading-relaxed">
                      {bp.description}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
};
