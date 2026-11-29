import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { ExperienceEntry } from '../data/experiences';
import { getDeterministicStaggerMs } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';

interface ExhibitArtworkProps {
  item: ExperienceEntry;
  variant?: 'card' | 'spotlight' | 'modal';
  className?: string;
  enableSlideshow?: boolean;
  paused?: boolean;
  interactiveIndicators?: boolean;
  indicatorPosition?: 'bottom-right' | 'top-left';
}

const SLIDE_INTERVAL_MS = 5000;
const CROSSFADE_DURATION_MS = 900;

/**
 * High-craft 16:10 visual cover stage displaying up to 3 gameplay screenshots
 * with smooth ~900ms GPU opacity crossfade, deterministic per-card stagger, reduced-motion
 * respect, and subtle micro-indicator bars (clickable on Spotlight & Inspector Modal).
 * Keeps GPU memory lean by mounting at most the active and outgoing slide layers.
 */
export const ExhibitArtwork: React.FC<ExhibitArtworkProps> = ({
  item,
  variant = 'card',
  className = '',
  enableSlideshow = true,
  paused = false,
  interactiveIndicators = false,
  indicatorPosition = 'bottom-right',
}) => {
  const slides = useMemo(() => {
    if (Array.isArray(item.thumbnails) && item.thumbnails.length > 0) {
      return item.thumbnails.slice(0, 3);
    }
    return item.coverImage ? [item.coverImage] : [];
  }, [item.thumbnails, item.coverImage]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [outgoingSlide, setOutgoingSlide] = useState<number | null>(null);
  const [isFadingIn, setIsFadingIn] = useState(false);
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const activeSlideRef = useRef(0);
  activeSlideRef.current = activeSlide;

  // Detect prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Reset image error map and slide index whenever the displayed exhibit or coverImage changes
  useEffect(() => {
    setFailedMap({});
    setActiveSlide(0);
    setOutgoingSlide(null);
    setIsFadingIn(false);
  }, [item.id, item.coverImage]);

  const transitionToSlide = (nextIndex: number) => {
    const current = activeSlideRef.current;
    if (nextIndex === current) return;
    const currentSrc = slides[current];
    const nextSrc = slides[nextIndex];
    if (currentSrc && nextSrc && currentSrc !== nextSrc && !prefersReducedMotion) {
      setOutgoingSlide(current);
      setActiveSlide(nextIndex);
      setIsFadingIn(true);
    } else {
      setOutgoingSlide(null);
      setActiveSlide(nextIndex);
      setIsFadingIn(false);
    }
  };

  // Clear outgoing layer once the 900ms opacity crossfade completes
  useEffect(() => {
    if (outgoingSlide === null) return;
    const raf = window.requestAnimationFrame(() => {
      setIsFadingIn(false);
    });
    const timer = window.setTimeout(() => {
      setOutgoingSlide(null);
    }, CROSSFADE_DURATION_MS + 60);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [outgoingSlide, activeSlide]);

  // Deterministically staggered slideshow timer so cards never crossfade in unison
  useEffect(() => {
    if (!enableSlideshow || paused || prefersReducedMotion || slides.length <= 1) {
      return;
    }

    const staggerOffset =
      variant === 'card' ? getDeterministicStaggerMs(item.id, 3400) : 0;

    let intervalId: number | null = null;
    const startTimer = window.setTimeout(() => {
      transitionToSlide((activeSlideRef.current + 1) % slides.length);
      intervalId = window.setInterval(() => {
        transitionToSlide((activeSlideRef.current + 1) % slides.length);
      }, SLIDE_INTERVAL_MS);
    }, SLIDE_INTERVAL_MS + staggerOffset);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, slides.length, enableSlideshow, paused, prefersReducedMotion, variant]);

  const allFailed = slides.length === 0 || slides.every((_, idx) => Boolean(failedMap[idx]));
  const safeActiveSlide = activeSlide < slides.length ? activeSlide : 0;
  const activeSrc = slides[safeActiveSlide];
  const outgoingSrc =
    outgoingSlide !== null && outgoingSlide < slides.length ? slides[outgoingSlide] : null;

  const indicatorPosClasses =
    indicatorPosition === 'top-left' ? 'top-3 left-3.5' : 'bottom-2.5 right-2.5';

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0a0a0f] select-none ${
        variant === 'card' ? 'aspect-[16/10]' : variant === 'modal' ? 'aspect-[16/9]' : 'h-full'
      } ${className}`}
    >
      {!allFailed ? (
        <div className="relative w-full h-full">
          {outgoingSrc && !failedMap[outgoingSlide!] && (
            <img
              key={`${item.id}-out-${outgoingSlide}`}
              src={outgoingSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
            />
          )}
          {activeSrc && !failedMap[safeActiveSlide] && (
            <img
              key={`${item.id}-active-${safeActiveSlide}`}
              src={activeSrc}
              alt={safeActiveSlide === 0 ? item.title : `${item.title} view ${safeActiveSlide + 1}`}
              referrerPolicy="no-referrer"
              loading={variant === 'spotlight' || variant === 'modal' ? 'eager' : 'lazy'}
              onError={() =>
                setFailedMap((prev) => ({
                  ...prev,
                  [safeActiveSlide]: true,
                }))
              }
              className={`absolute inset-0 w-full h-full object-cover z-[1] transition-[opacity,transform] duration-900 ease-in-out group-hover:scale-[1.03] ${
                isFadingIn ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}
        </div>
      ) : (
        <BlueprintFallback item={item} />
      )}

      {/* Subtle top and bottom edge scrims so corner stamps read crisply without obscuring gameplay center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,7,10,0.42) 0%, rgba(7,7,10,0) 28%, rgba(7,7,10,0) 72%, rgba(7,7,10,0.52) 100%)',
        }}
      />

      {/* Ultra-subtle 3-photo micro-indicator bars */}
      {!allFailed && slides.length > 1 && (
        <div
          className={`absolute ${indicatorPosClasses} z-[3] flex items-center gap-1 ${
            interactiveIndicators ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          aria-hidden={!interactiveIndicators}
        >
          {slides.map((_, idx) => {
            const isActive = idx === safeActiveSlide;
            if (interactiveIndicators) {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    uiSound.playHover();
                    transitionToSlide(idx);
                  }}
                  aria-label={`View screenshot ${idx + 1} of ${slides.length}`}
                  aria-pressed={isActive}
                  className="inline-flex items-center justify-center py-2 px-0.5 cursor-pointer group/ind"
                >
                  <span
                    className={`block h-[3px] rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                        : 'w-2.5 bg-white/35 group-hover/ind:bg-white/65'
                    }`}
                  />
                </button>
              );
            }
            return (
              <span
                key={idx}
                className={`block h-[2.5px] rounded-full transition-all duration-300 ${
                  isActive ? 'w-3.5 bg-white/90' : 'w-1.5 bg-white/32'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * Minimal architectural blueprint grid used for coming-soon lab notes or image load fallback.
 */
const BlueprintFallback: React.FC<{ item: ExperienceEntry }> = ({ item }) => (
  <svg
    viewBox="0 0 400 250"
    className="w-full h-full"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <rect width="400" height="250" fill="#0a0a10" />
    <g stroke={item.accentColor} strokeOpacity="0.12" strokeWidth="1">
      {[40, 80, 120, 160, 200].map((y) => (
        <line key={y} x1="0" y1={y} x2="400" y2={y} />
      ))}
      {[50, 100, 150, 200, 250, 300, 350].map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2="250" />
      ))}
    </g>
    <circle
      cx="200"
      cy="125"
      r="62"
      fill="none"
      stroke={item.accentColor}
      strokeOpacity="0.34"
      strokeWidth="1.2"
      strokeDasharray="4 6"
    />
    <circle
      cx="200"
      cy="125"
      r="34"
      fill="none"
      stroke={item.accentColor}
      strokeOpacity="0.5"
      strokeWidth="1.2"
    />
    <line x1="125" y1="125" x2="275" y2="125" stroke={item.accentColor} strokeOpacity="0.28" />
    <line x1="200" y1="50" x2="200" y2="200" stroke={item.accentColor} strokeOpacity="0.28" />
  </svg>
);
