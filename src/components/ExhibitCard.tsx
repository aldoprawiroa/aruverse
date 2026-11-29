import React from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Monitor,
  Smartphone,
} from 'lucide-react';
import {
  DEVICE_FIT_BADGE_LABELS,
  VIBE_LABELS,
  type ExperienceEntry,
} from '../data/experiences';
import { uiSound } from '../utils/uiSound';
import { ExhibitArtwork } from './ExhibitArtwork';

interface ExhibitCardProps {
  item: ExperienceEntry;
  isFavorite: boolean;
  onSelect: (item: ExperienceEntry) => void;
  onToggleFavorite: (id: string) => void;
  onHover?: (item: ExperienceEntry) => void;
  enableSlideshow?: boolean;
  className?: string;
}

/**
 * Restrained, museum-grade exhibit card shared by both Discover horizontal shelves
 * and the scalable Library grid. Keeps the 16:10 gameplay screenshot focal while
 * surfacing Mode, Device Fit, Favorites, and up to 2 primary Vibes without clutter.
 */
export const ExhibitCard: React.FC<ExhibitCardProps> = ({
  item,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onHover,
  enableSlideshow = true,
  className = '',
}) => {
  const topVibes = item.vibes.slice(0, 2).map((v) => VIBE_LABELS[v]);

  const deviceBadgeClasses =
    item.deviceFit === 'pc-recommended'
      ? 'bg-[#07070a]/86 border-amber-400/35 text-amber-200'
      : item.deviceFit === 'mobile-first'
        ? 'bg-[#07070a]/86 border-emerald-400/30 text-emerald-200'
        : 'bg-[#07070a]/84 border-white/[0.14] text-zinc-200';

  return (
    <article
      className={`group relative rounded-2xl bg-[#0e0e13] border border-white/[0.08] hover:border-white/[0.18] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${className}`}
    >
      {/* Top-Right Circular Favorite Toggle (sibling to main card button for valid HTML) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          uiSound.playClick();
          onToggleFavorite(item.id);
        }}
        aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Save ${item.title} to favorites`}
        aria-pressed={isFavorite}
        className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-full border transition-all active:scale-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          isFavorite
            ? 'bg-zinc-100 border-white text-zinc-950 shadow-[0_4px_14px_rgba(0,0,0,0.5)]'
            : 'bg-[#07070a]/78 hover:bg-[#15151c] border-white/[0.14] text-zinc-300 hover:text-white'
        }`}
      >
        <Bookmark
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            isFavorite ? 'fill-zinc-950 scale-105' : ''
          }`}
        />
      </button>

      {/* Primary Card Trigger */}
      <button
        type="button"
        onClick={() => {
          uiSound.playSwoosh();
          onSelect(item);
        }}
        onMouseEnter={() => {
          onHover?.(item);
        }}
        onFocus={() => {
          onHover?.(item);
        }}
        aria-label={`${item.title} (${item.modeBadge}): Inspect and launch`}
        className="w-full h-full text-left flex flex-col justify-between active:scale-[0.99] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-2xl"
      >
        <div className="w-full">
          {/* 16:10 Gameplay Screenshot Thumbnail */}
          <div className="relative border-b border-white/[0.07]">
            <ExhibitArtwork item={item} variant="card" enableSlideshow={enableSlideshow} />

            {/* Top-Left Concise Mode Badge */}
            <div className="absolute top-2.5 left-2.5 pr-11 z-[3] pointer-events-none">
              <span className="inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded bg-[#07070a]/80 border border-white/[0.12] font-mono text-[10px] text-zinc-100 truncate">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.accentColor }}
                />
                <span className="truncate">{item.modeBadge}</span>
              </span>
            </div>

            {/* Bottom-Left Compact Device Fit Micro-Badge */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 pr-12 z-[3] pointer-events-none flex items-center">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] tracking-tight whitespace-nowrap ${deviceBadgeClasses}`}
              >
                {item.deviceFit === 'pc-recommended' && (
                  <Monitor className="w-3 h-3 shrink-0 text-amber-300" />
                )}
                {item.deviceFit === 'cross-platform' && (
                  <>
                    <Monitor className="w-3 h-3 shrink-0 text-zinc-300" />
                    <Smartphone className="w-3 h-3 shrink-0 text-zinc-400" />
                  </>
                )}
                {item.deviceFit === 'mobile-first' && (
                  <Smartphone className="w-3 h-3 shrink-0 text-emerald-300" />
                )}
                <span>{DEVICE_FIT_BADGE_LABELS[item.deviceFit]}</span>
              </span>
            </div>
          </div>

          {/* Card Body Typography */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold text-white leading-snug group-hover:text-white transition-colors">
                {item.title}
              </h3>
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

        {/* Clean Unboxed Vibe Footer + Open Trigger */}
        <div className="w-full px-4 py-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-500">
          <span className="truncate">{topVibes.join(' · ')}</span>
          <span className="text-zinc-300 group-hover:text-white shrink-0">Open →</span>
        </div>
      </button>
    </article>
  );
};
