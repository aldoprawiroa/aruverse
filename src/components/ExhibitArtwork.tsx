import React, { useState, useEffect } from 'react';
import type { ExperienceEntry } from '../data/experiences';

interface ExhibitArtworkProps {
  item: ExperienceEntry;
  variant?: 'card' | 'spotlight' | 'modal';
  className?: string;
}

/**
 * High-craft 16:10 visual cover stage displaying real in-game gameplay screenshot thumbnails
 * via item.coverImage with smooth hover zoom, resetting fallback state whenever item changes,
 * and rendering a minimal architectural blueprint fallback only if an image fails or for upcoming items.
 */
export const ExhibitArtwork: React.FC<ExhibitArtworkProps> = ({
  item,
  variant = 'card',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // Reset image error state whenever the displayed exhibit or coverImage URL changes
  useEffect(() => {
    setImgFailed(false);
  }, [item.id, item.coverImage]);

  const showImage = Boolean(item.coverImage) && !imgFailed;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0a0a0f] select-none ${
        variant === 'card' ? 'aspect-[16/10]' : variant === 'modal' ? 'aspect-[16/9]' : 'h-full'
      } ${className}`}
    >
      {showImage ? (
        <img
          src={item.coverImage}
          alt={item.title}
          referrerPolicy="no-referrer"
          loading={variant === 'spotlight' || variant === 'modal' ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <BlueprintFallback item={item} />
      )}

      {/* Subtle top and bottom edge scrims so corner stamps read crisply without obscuring gameplay center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,7,10,0.42) 0%, rgba(7,7,10,0) 28%, rgba(7,7,10,0) 72%, rgba(7,7,10,0.48) 100%)',
        }}
      />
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
