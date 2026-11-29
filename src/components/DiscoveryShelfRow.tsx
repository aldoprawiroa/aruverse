import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ExperienceEntry } from '../data/experiences';
import type { DiscoveryShelf, FilterCriteria } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';
import { ExhibitCard } from './ExhibitCard';

interface DiscoveryShelfRowProps {
  shelf: DiscoveryShelf;
  favoriteIds: string[];
  onSelectExperience: (item: ExperienceEntry) => void;
  onToggleFavorite: (id: string) => void;
  onHoverExperience: (item: ExperienceEntry) => void;
  onViewAll?: (filterPatch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => void;
  enableSlideshow?: boolean;
}

/**
 * Curated horizontal swimlane for Discover mode.
 * Snap-scrolls smoothly on touch devices and offers left/right arrow buttons on desktop.
 */
export const DiscoveryShelfRow: React.FC<DiscoveryShelfRowProps> = ({
  shelf,
  favoriteIds,
  onSelectExperience,
  onToggleFavorite,
  onHoverExperience,
  onViewAll,
  enableSlideshow = true,
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = railRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, shelf.items.length]);

  const scrollByDelta = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    uiSound.playHover();
    const step = Math.max(310, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section
      aria-label={shelf.title}
      data-testid={`shelf-${shelf.id}`}
      className="mb-8 sm:mb-10"
    >
      {/* Shelf Header */}
      <div className="flex items-end justify-between gap-4 mb-3.5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight truncate">
              {shelf.title}
            </h2>
            <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0">
              {shelf.items.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs sm:text-[13px] text-zinc-400 truncate">
            {shelf.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Horizontal Scroll Arrows */}
          <div className="hidden md:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByDelta(-1)}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${shelf.title} left`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-30 disabled:cursor-default transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDelta(1)}
              disabled={!canScrollRight}
              aria-label={`Scroll ${shelf.title} right`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-30 disabled:cursor-default transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {shelf.viewAllFilter && onViewAll && (
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onViewAll(shelf.viewAllFilter!);
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Snap-Scroll Rail */}
      <div className="relative -mx-4 sm:-mx-8 px-4 sm:px-8">
        <div
          ref={railRef}
          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {shelf.items.map((item) => (
            <ExhibitCard
              key={`${shelf.id}-${item.id}`}
              item={item}
              isFavorite={favoriteIds.includes(item.id)}
              onSelect={onSelectExperience}
              onToggleFavorite={onToggleFavorite}
              onHover={onHoverExperience}
              enableSlideshow={enableSlideshow}
              className="w-[274px] sm:w-[298px] lg:w-[310px] shrink-0 snap-start"
            />
          ))}
        </div>

        {/* Right-Edge Fade Hint when more cards extend off-screen */}
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#07070a] via-[#07070a]/55 to-transparent"
          />
        )}
      </div>
    </section>
  );
};
