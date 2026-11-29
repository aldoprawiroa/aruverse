import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  Play,
  SlidersHorizontal,
  Bookmark,
  Monitor,
  Smartphone,
  Clock,
  Library,
  ArrowDownWideNarrow,
} from 'lucide-react';
import {
  ALL_VIBES,
  CATEGORY_LABELS,
  DEVICE_FIT_BADGE_LABELS,
  DEVICE_FIT_FILTER_LABELS,
  EXPERIENCES,
  VIBE_LABELS,
  type DeviceFit,
  type ExperienceCategory,
  type ExperienceEntry,
  type ExperienceVibe,
} from '../data/experiences';
import {
  buildDiscoveryShelves,
  countActiveFilters,
  filterExperiences,
  getCatalogCounts,
  type FilterCriteria,
  type HubMode,
  type SortOption,
} from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';
import { ExhibitArtwork } from './ExhibitArtwork';
import { ExhibitCard } from './ExhibitCard';
import { DiscoveryShelfRow } from './DiscoveryShelfRow';
import { MobileFilterSheet } from './MobileFilterSheet';

interface ExhibitionHubProps {
  hubMode: HubMode;
  filters: Omit<FilterCriteria, 'favoriteIds'>;
  favoriteIds: string[];
  recentIds: string[];
  spotlightAutoRotate: boolean;
  thumbnailSlideshow: boolean;
  isOverlayOpen: boolean;
  onChangeMode: (mode: HubMode) => void;
  onUpdateFilters: (patch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => void;
  onToggleVibe: (vibe: ExperienceVibe) => void;
  onResetFilters: () => void;
  onViewShelfInLibrary: (filterPatch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => void;
  onToggleFavorite: (id: string) => void;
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

const DEVICE_ORDER: Array<'all' | DeviceFit> = [
  'all',
  'pc-recommended',
  'cross-platform',
  'mobile-first',
];

const PAGE_SIZE = 12;

interface QuickChip {
  id: string;
  label: string;
  isActive: (f: Omit<FilterCriteria, 'favoriteIds'>) => boolean;
  onSelect: () => void;
}

/**
 * Phase 2: Dual-Mode Scalable Discovery Storefront & Multi-Facet Library.
 * - Discover Mode: Compact Editorial Hero Spotlight + Curated Horizontal Swimlanes
 *   (Recently Played, Saved Favorites, Party, Couple/Duo, Competitive, Chill/Labs, Best on PC, Pocket)
 *   + Browse Full Library Callout + Upcoming Lab Notes.
 * - Library Mode: Safe-area sticky multi-facet filter bar on desktop, thumb-friendly 1-row quick chips
 *   + Mobile Filter Bottom Sheet on mobile, and paginated "Load more" grid built for 50-100+ worlds.
 */
export const ExhibitionHub: React.FC<ExhibitionHubProps> = ({
  hubMode,
  filters,
  favoriteIds,
  recentIds,
  spotlightAutoRotate,
  thumbnailSlideshow,
  isOverlayOpen,
  onChangeMode,
  onUpdateFilters,
  onToggleVibe,
  onResetFilters,
  onViewShelfInLibrary,
  onToggleFavorite,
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
  const [spotlightResetTick, setSpotlightResetTick] = useState(0);
  const [isSpotlightPausedByHover, setIsSpotlightPausedByHover] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [expandedBlueprintId, setExpandedBlueprintId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const lastHoveredIdRef = useRef<string | null>(null);

  const activeSpotlight = featuredItems[spotlightIndex] ?? featuredItems[0];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const isSpotlightAutoActive =
    hubMode === 'discover' &&
    spotlightAutoRotate &&
    !isOverlayOpen &&
    !showMobileFilters &&
    !isSpotlightPausedByHover &&
    !prefersReducedMotion &&
    featuredItems.length > 1;

  useEffect(() => {
    if (!isSpotlightAutoActive) return;
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % featuredItems.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isSpotlightAutoActive, featuredItems.length, spotlightResetTick]);

  const discoveryShelves = useMemo(
    () => buildDiscoveryShelves(EXPERIENCES, recentIds, favoriteIds),
    [recentIds, favoriteIds]
  );

  const filteredExperiences = useMemo(
    () =>
      filterExperiences(EXPERIENCES, {
        ...filters,
        favoriteIds,
      }),
    [filters, favoriteIds]
  );

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  // Reset pagination whenever filter criteria or sort changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters, favoriteIds.length]);

  // Sync adaptive ambient aura lighting with the current spotlight exhibit
  useEffect(() => {
    if (activeSpotlight) {
      onActiveExperienceChange(activeSpotlight);
    }
  }, [activeSpotlight, onActiveExperienceChange]);

  const handleCardHover = (item: ExperienceEntry) => {
    if (lastHoveredIdRef.current !== item.id) {
      lastHoveredIdRef.current = item.id;
      uiSound.playHover();
      onActiveExperienceChange(item);
    }
  };

  const stepSpotlight = (delta: number) => {
    uiSound.playHover();
    setSpotlightIndex((prev) => (prev + delta + featuredItems.length) % featuredItems.length);
    setSpotlightResetTick((t) => t + 1);
  };

  const jumpToSpotlight = (index: number) => {
    uiSound.playHover();
    setSpotlightIndex(index);
    setSpotlightResetTick((t) => t + 1);
  };

  const visibleItems = filteredExperiences.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredExperiences.length - visibleItems.length);

  // Mobile 1-row quick chips (< 768px)
  const mobileQuickChips: QuickChip[] = [
    {
      id: 'all',
      label: 'All',
      isActive: (f) =>
        f.category === 'all' &&
        f.vibes.length === 0 &&
        f.deviceFit === 'all' &&
        !f.multiplayerOnly &&
        !f.favoritesOnly,
      onSelect: () => onResetFilters(),
    },
    {
      id: 'couple',
      label: 'Couple / Duo',
      isActive: (f) => f.vibes.includes('couple'),
      onSelect: () => onToggleVibe('couple'),
    },
    {
      id: 'competitive',
      label: 'Competitive',
      isActive: (f) => f.vibes.includes('competitive'),
      onSelect: () => onToggleVibe('competitive'),
    },
    {
      id: 'party',
      label: 'Party',
      isActive: (f) => f.vibes.includes('party'),
      onSelect: () => onToggleVibe('party'),
    },
    {
      id: 'chill',
      label: 'Chill',
      isActive: (f) => f.vibes.includes('chill'),
      onSelect: () => onToggleVibe('chill'),
    },
    {
      id: 'pc-recommended',
      label: 'Best on PC',
      isActive: (f) => f.deviceFit === 'pc-recommended',
      onSelect: () =>
        onUpdateFilters({
          deviceFit: filters.deviceFit === 'pc-recommended' ? 'all' : 'pc-recommended',
        }),
    },
    {
      id: 'mobile-first',
      label: 'Pocket',
      isActive: (f) => f.deviceFit === 'mobile-first',
      onSelect: () =>
        onUpdateFilters({
          deviceFit: filters.deviceFit === 'mobile-first' ? 'all' : 'mobile-first',
        }),
    },
  ];

  const renderSpotlightDevicePill = (item: ExperienceEntry) => {
    const toneClass =
      item.deviceFit === 'pc-recommended'
        ? 'bg-amber-400/12 border-amber-400/35 text-amber-200'
        : item.deviceFit === 'mobile-first'
          ? 'bg-emerald-400/12 border-emerald-400/35 text-emerald-200'
          : 'bg-white/[0.06] border-white/[0.12] text-zinc-200';

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border font-mono text-[11px] whitespace-nowrap ${toneClass}`}
      >
        {item.deviceFit === 'pc-recommended' && (
          <Monitor className="w-3.5 h-3.5 shrink-0 text-amber-300" />
        )}
        {item.deviceFit === 'cross-platform' && (
          <>
            <Monitor className="w-3.5 h-3.5 shrink-0 text-zinc-300" />
            <Smartphone className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
          </>
        )}
        {item.deviceFit === 'mobile-first' && (
          <Smartphone className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
        )}
        <span>{DEVICE_FIT_BADGE_LABELS[item.deviceFit]}</span>
      </span>
    );
  };

  return (
    <main
      className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-7 pb-16 overflow-x-clip"
      style={{
        paddingBottom: 'max(4rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* ================================================================= */}
      {/* DISCOVER MODE: HERO SPOTLIGHT + CURATED HORIZONTAL SWIMLANES       */}
      {/* ================================================================= */}
      {hubMode === 'discover' && (
        <div data-testid="discover-view">
          {/* 1. COMPACT EDITORIAL HERO SPOTLIGHT */}
          {activeSpotlight && (
            <section
              aria-label="Featured Exhibit Spotlight"
              className="mb-8 sm:mb-10"
              onMouseEnter={() => setIsSpotlightPausedByHover(true)}
              onMouseLeave={() => setIsSpotlightPausedByHover(false)}
              onFocusCapture={() => setIsSpotlightPausedByHover(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsSpotlightPausedByHover(false);
                }
              }}
            >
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
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="grid grid-cols-1 md:grid-cols-12 items-stretch"
                  >
                    {/* Visual Artwork Stage */}
                    <div className="md:col-span-5 relative h-[190px] sm:h-[225px] md:h-auto md:min-h-[268px] overflow-hidden border-b md:border-b-0 md:border-r border-white/[0.08]">
                      <ExhibitArtwork
                        item={activeSpotlight}
                        variant="spotlight"
                        className="h-full"
                        enableSlideshow={thumbnailSlideshow}
                        paused={isOverlayOpen || showMobileFilters}
                        interactiveIndicators
                      />
                      <div className="absolute top-3 left-3 z-[4] font-mono text-[11px] tracking-wider px-2.5 py-1 rounded-md bg-[#07070a]/82 border border-white/[0.12] text-zinc-200 tabular-nums">
                        Curated Spotlight · {String(spotlightIndex + 1).padStart(2, '0')}/
                        {String(featuredItems.length).padStart(2, '0')}
                      </div>
                    </div>

                    {/* Editorial Dossier */}
                    <div className="md:col-span-7 p-5 sm:p-6 lg:px-7 lg:py-6 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                          <span style={{ color: activeSpotlight.accentColor }}>
                            {CATEGORY_LABELS[activeSpotlight.category]}
                          </span>
                          <span aria-hidden="true" className="text-zinc-600">·</span>
                          <span className="text-zinc-300">{activeSpotlight.modeBadge}</span>
                          <span aria-hidden="true" className="text-zinc-600">·</span>
                          {renderSpotlightDevicePill(activeSpotlight)}
                        </div>

                        <h1
                          className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-[1.1]"
                          style={{ textWrap: 'balance' }}
                        >
                          {activeSpotlight.title}
                        </h1>

                        <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2 max-w-2xl">
                          {activeSpotlight.description}
                        </p>

                        {/* Unboxed Vibe & Session Metadata */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-zinc-400">
                          <span className="text-zinc-300">
                            {activeSpotlight.vibes.map((v) => VIBE_LABELS[v]).join(' · ')}
                          </span>
                          <span aria-hidden="true" className="text-zinc-700">|</span>
                          <span className="inline-flex items-center gap-1 text-zinc-500">
                            <Clock className="w-3 h-3" />
                            <span>{activeSpotlight.sessionLength}</span>
                          </span>
                        </div>
                      </div>

                      {/* Primary Action & Spotlight Switcher */}
                      <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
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

                          <button
                            type="button"
                            onClick={() => {
                              uiSound.playClick();
                              onToggleFavorite(activeSpotlight.id);
                            }}
                            aria-label={
                              favoriteIds.includes(activeSpotlight.id)
                                ? `Remove ${activeSpotlight.title} from favorites`
                                : `Save ${activeSpotlight.title} to favorites`
                            }
                            aria-pressed={favoriteIds.includes(activeSpotlight.id)}
                            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border transition-colors cursor-pointer ${
                              favoriteIds.includes(activeSpotlight.id)
                                ? 'bg-zinc-100 text-zinc-950 border-white'
                                : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/[0.08] text-zinc-300 hover:text-white'
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                favoriteIds.includes(activeSpotlight.id) ? 'fill-zinc-950' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => stepSpotlight(-1)}
                            aria-label="Previous featured exhibit"
                            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>

                          <div
                            className="flex items-center gap-1 px-0.5 sm:px-1"
                            role="tablist"
                            aria-label="Featured exhibits"
                          >
                            {featuredItems.map((feat, i) => {
                              const isCurrent = i === spotlightIndex;
                              return (
                                <button
                                  key={feat.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={isCurrent}
                                  aria-label={`Spotlight ${feat.shortTitle}`}
                                  onClick={() => jumpToSpotlight(i)}
                                  className="inline-flex items-center justify-center h-[36px] px-1 cursor-pointer"
                                >
                                  <span
                                    className="relative block h-1.5 rounded-full overflow-hidden transition-all duration-200 bg-white/[0.2]"
                                    style={{
                                      width: isCurrent ? '28px' : '6px',
                                    }}
                                  >
                                    {isCurrent && (
                                      <span
                                        key={`${feat.id}-${spotlightResetTick}-${isSpotlightAutoActive ? 'auto' : 'paused'}`}
                                        data-testid="spotlight-progress-bar"
                                        className={`block h-full w-full rounded-full ${
                                          isSpotlightAutoActive ? 'animate-spotlight-progress' : ''
                                        }`}
                                        style={{
                                          backgroundColor: feat.accentColor,
                                        }}
                                      />
                                    )}
                                  </span>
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

          {/* 2. CURATED HORIZONTAL SWIMLANES */}
          <div data-testid="discovery-shelves">
            {discoveryShelves.map((shelf) => (
              <DiscoveryShelfRow
                key={shelf.id}
                shelf={shelf}
                favoriteIds={favoriteIds}
                onSelectExperience={onSelectExperience}
                onToggleFavorite={onToggleFavorite}
                onHoverExperience={handleCardHover}
                onViewAll={shelf.viewAllFilter ? onViewShelfInLibrary : undefined}
                enableSlideshow={thumbnailSlideshow}
              />
            ))}
          </div>

          {/* 3. COMPACT BROWSE FULL LIBRARY CALLOUT */}
          <section
            aria-label="Browse Full Library"
            className="mt-4 rounded-2xl bg-[#0e0e13]/90 border border-white/[0.08] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-200 shrink-0">
                <Library className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Explore the Complete {counts.all}-World Library
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-zinc-400">
                  Combine category, multi-select vibes, device fit, saved favorites, and live search.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onChangeMode('library');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Browse Full Library</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* LIBRARY MODE: MULTI-FACET FILTERABLE & SORTABLE CATALOG           */}
      {/* ================================================================= */}
      {hubMode === 'library' && (
        <div data-testid="library-view">
          {/* DESKTOP MULTI-FACET STICKY FILTER BAR (md+) */}
          <section
            aria-label="Desktop library filters"
            className="hidden md:block sticky-filter-bar z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 mb-5 bg-[#07070a]/94 backdrop-blur-md border-y border-white/[0.08]"
          >
            {/* Row 1: Category Tabs + Search + Sort + Saved Only */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
                {FILTER_ORDER.map((cat) => {
                  const isSelected = filters.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        onUpdateFilters({ category: cat });
                      }}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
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
                        {counts[cat]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Search Input */}
                <div className="relative w-[220px] lg:w-[270px]">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={filters.searchQuery}
                    onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                    placeholder="Search worlds, vibes, tags..."
                    aria-label="Search experiences by title, genre, vibe, or tags"
                    className="w-full min-h-[38px] pl-8.5 pr-8 py-1.5 rounded-lg bg-[#0e0e13] border border-white/[0.09] focus:border-white/30 focus:outline-none text-xs text-zinc-100 placeholder:text-zinc-500 transition-colors"
                  />
                  {filters.searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateFilters({ searchQuery: '' });
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search query"
                      className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-7 h-7 rounded-md text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Sort Select */}
                <div className="relative inline-flex items-center">
                  <ArrowDownWideNarrow
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 w-3.5 h-3.5 text-zinc-400"
                  />
                  <select
                    aria-label="Sort exhibits"
                    value={filters.sortBy}
                    onChange={(e) => {
                      uiSound.playClick();
                      onUpdateFilters({ sortBy: e.target.value as SortOption });
                    }}
                    className="min-h-[38px] pl-8 pr-7 py-1.5 rounded-lg bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.09] text-xs font-medium text-zinc-200 focus:outline-none focus:border-white/30 cursor-pointer"
                  >
                    <option value="featured" className="bg-[#0e0e13] text-zinc-100">
                      Featured
                    </option>
                    <option value="newest" className="bg-[#0e0e13] text-zinc-100">
                      Newest
                    </option>
                    <option value="az" className="bg-[#0e0e13] text-zinc-100">
                      A-Z
                    </option>
                  </select>
                </div>

                {/* Saved Only Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onUpdateFilters({ favoritesOnly: !filters.favoritesOnly });
                  }}
                  aria-pressed={filters.favoritesOnly}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.favoritesOnly
                      ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                      : 'bg-[#0e0e13] text-zinc-300 hover:text-white hover:bg-[#15151c] border-white/[0.08]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${filters.favoritesOnly ? 'fill-zinc-950' : ''}`}
                  />
                  <span>Saved Only</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                    {favoriteIds.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Row 2 (Compact): Multi-Select Vibe Pills + Vertical Divider + Device Fit Segmented Filter */}
            <div className="mt-2.5 pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className={`inline-flex items-center min-h-[32px] px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-sky-400/18 text-sky-200 border-sky-400/45 font-semibold'
                          : 'bg-[#0e0e13]/85 text-zinc-400 hover:text-zinc-100 hover:bg-[#15151c] border-white/[0.07]'
                      }`}
                    >
                      {VIBE_LABELS[vibe]}
                    </button>
                  );
                })}

                <span
                  aria-hidden="true"
                  className="inline-block w-px h-4 bg-white/[0.1] mx-1 shrink-0"
                />

                {/* Device Fit Segmented Filter */}
                <div
                  role="group"
                  aria-label="Filter by device fit"
                  className="inline-flex items-center p-0.5 rounded-lg bg-[#0e0e13] border border-white/[0.08]"
                >
                  {DEVICE_ORDER.map((dev) => {
                    const selected = filters.deviceFit === dev;
                    return (
                      <button
                        key={dev}
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onUpdateFilters({ deviceFit: dev });
                        }}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected
                            ? 'bg-zinc-100 text-zinc-950 font-semibold'
                            : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {dev === 'pc-recommended' && <Monitor className="w-3 h-3 shrink-0" />}
                        {dev === 'mobile-first' && <Smartphone className="w-3 h-3 shrink-0" />}
                        <span>{DEVICE_FIT_FILTER_LABELS[dev]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 shrink-0">
                  <span className="tabular-nums">{activeFilterCount} active</span>
                  <span aria-hidden="true" className="text-zinc-700">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      uiSound.playClick();
                      onResetFilters();
                    }}
                    className="text-zinc-200 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Reset all
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* MOBILE FILTER BAR (< 768px): Clean Search + Filters Button + 1-Row Quick Chips */}
          <section aria-label="Mobile library filters" className="md:hidden mb-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={filters.searchQuery}
                  onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                  placeholder="Search worlds, vibes, tags..."
                  aria-label="Search experiences by title, genre, vibe, or tags"
                  className="w-full min-h-[44px] pl-9 pr-9 py-2 rounded-xl bg-[#0e0e13] border border-white/[0.09] focus:border-white/30 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-500"
                />
                {filters.searchQuery && (
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ searchQuery: '' })}
                    aria-label="Clear search query"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-md text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  uiSound.playSwoosh();
                  setShowMobileFilters(true);
                }}
                aria-label="Open library filters"
                data-testid="mobile-filters-trigger"
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeFilterCount > 0
                    ? 'bg-zinc-100 text-zinc-950 border-white'
                    : 'bg-[#0e0e13] text-zinc-200 border-white/[0.1]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full bg-zinc-950/15 text-zinc-950 leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Single Horizontally Scrollable Quick-Chip Row with Right-Edge Fade */}
            <div className="relative">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-10 pb-0.5">
                {mobileQuickChips.map((chip) => {
                  const active = chip.isActive(filters);
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        chip.onSelect();
                      }}
                      aria-pressed={active}
                      className={`inline-flex items-center min-h-[38px] px-3.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                          : 'bg-[#0e0e13] text-zinc-300 border-white/[0.08]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#07070a] via-[#07070a]/75 to-transparent"
              />
            </div>
          </section>

          {/* SCALABLE EXHIBITION CATALOG GRID WITH LOAD MORE PAGINATION */}
          <section aria-label="Exhibition Catalog">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 tabular-nums">
                <span>
                  Showing {visibleItems.length} of {filteredExperiences.length} matching exhibits
                  {filteredExperiences.length !== counts.all ? ` (${counts.all} total)` : ''}
                </span>
                {activeFilterCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-zinc-700">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        onResetFilters();
                      }}
                      className="text-zinc-200 hover:text-white underline underline-offset-4 cursor-pointer"
                    >
                      Reset all
                    </button>
                  </>
                )}
              </div>
            </div>

            {visibleItems.length > 0 ? (
              <>
                <div
                  data-testid="exhibition-grid"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                >
                  {visibleItems.map((item) => (
                    <ExhibitCard
                      key={item.id}
                      item={item}
                      isFavorite={favoriteIds.includes(item.id)}
                      onSelect={onSelectExperience}
                      onToggleFavorite={onToggleFavorite}
                      onHover={handleCardHover}
                      enableSlideshow={thumbnailSlideshow}
                    />
                  ))}
                </div>

                {remainingCount > 0 && (
                  <div className="mt-7 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        uiSound.playClick();
                        setVisibleCount((prev) => prev + PAGE_SIZE);
                      }}
                      data-testid="load-more-button"
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.12] hover:border-white/25 text-sm font-medium text-zinc-200 hover:text-white transition-all cursor-pointer tabular-nums"
                    >
                      <span>Load more exhibits ({remainingCount} remaining)</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div
                data-testid="empty-catalog-state"
                className="rounded-2xl bg-[#0e0e13] border border-white/[0.08] p-10 text-center"
              >
                <p className="font-display text-lg font-bold text-white">
                  {filters.favoritesOnly && favoriteIds.length === 0
                    ? 'No saved favorites yet'
                    : 'No matching exhibits found'}
                </p>
                <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto">
                  {filters.favoritesOnly && favoriteIds.length === 0
                    ? 'Tap the bookmark icon on any exhibit card to build your personal saved shelf.'
                    : 'Try removing one of your active vibe or device filters to explore more of the ARUVERSE library.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onResetFilters();
                  }}
                  className="mt-5 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  Show All {counts.all} Exhibits
                </button>
              </div>
            )}
          </section>

          {/* Mobile Filter Bottom Sheet */}
          <MobileFilterSheet
            open={showMobileFilters}
            onClose={() => setShowMobileFilters(false)}
            filters={filters}
            counts={counts}
            favoriteCount={favoriteIds.length}
            resultCount={filteredExperiences.length}
            onUpdateFilters={onUpdateFilters}
            onToggleVibe={onToggleVibe}
            onResetFilters={onResetFilters}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* UPCOMING LAB NOTES (SUBTLE BLUEPRINT SHELF AT BOTTOM)             */}
      {/* ================================================================= */}
      {upcomingItems.length > 0 && (
        <section
          aria-label="Upcoming Lab Blueprints"
          className="mt-12 pt-8 border-t border-white/[0.07]"
        >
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
