import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Play,
  Users,
  Copy,
  Check,
  Shuffle,
  Monitor,
  Smartphone,
  ExternalLink,
  Compass,
  Sparkles,
  Gamepad2,
  Bookmark,
  Clock,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  VIBE_LABELS,
  type ExperienceEntry,
} from '../data/experiences';
import {
  buildInviteUrl,
  copyTextToClipboard,
  sanitizeRoomCode,
} from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';
import { ExhibitArtwork } from './ExhibitArtwork';

interface ExperienceModalProps {
  experience: ExperienceEntry | null;
  isFavorite: boolean;
  initialRoomCode: string | null;
  isDirectRoomInvite: boolean;
  enableSlideshow?: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onLaunch: (item: ExperienceEntry, roomCode: string | null) => void;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getContextualBannerCopy(item: ExperienceEntry): { title: string; subtitle: string } {
  switch (item.category) {
    case 'simulations':
      return {
        title: 'Interactive 3D Simulation · Instant full-screen launch',
        subtitle: 'Runs directly in your browser with responsive desktop orbit and mobile touch controls.',
      };
    case 'toys':
      return {
        title: 'Tactile Physics Toy · Tap, drag & poke directly',
        subtitle: 'Designed for immediate hands-on play, with zero menus or setup required.',
      };
    case 'sandboxes':
      return {
        title: 'Cozy Creative Sandbox · Build at your own pace',
        subtitle: 'Launch full-screen to sculpt biomes and rotate your miniature world freely.',
      };
    default:
      return {
        title: `${item.modeBadge} · Instant full-screen launch`,
        subtitle: 'Play immediately on desktop keyboard or mobile touch, with zero lobby needed.',
      };
  }
}

/**
 * Exhibit Inspector & Launch Modal.
 * Centered obsidian modal on desktop (>= 640px); morphs into a thumb-friendly Bottom Sheet
 * (max-h-[90dvh], drag handle, sticky safe-area bottom CTA) on mobile (< 640px).
 * Displays Favorite toggle, Vibes + Session Length, clear Device Recommendation Strip,
 * Desktop/Mobile Controls, and Multiplayer Room setup when supported.
 */
export const ExperienceModal: React.FC<ExperienceModalProps> = ({
  experience,
  isFavorite,
  initialRoomCode,
  isDirectRoomInvite,
  enableSlideshow = true,
  onToggleFavorite,
  onClose,
  onLaunch,
}) => {
  const [roomCodeInput, setRoomCodeInput] = useState(initialRoomCode ?? '');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const isMultiplayer = experience?.supportsMultiplayer === true;

  useEffect(() => {
    setRoomCodeInput(isMultiplayer ? (initialRoomCode ?? '') : '');
    setCopiedInvite(false);
  }, [experience, initialRoomCode, isMultiplayer]);

  useEffect(() => {
    if (!experience) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [experience, onClose]);

  const cleanRoom = isMultiplayer ? sanitizeRoomCode(roomCodeInput) : null;

  const handleCopyInvite = async () => {
    if (!experience || !isMultiplayer) return;
    uiSound.playClick();
    const codeToShare = cleanRoom || generateRoomCode();
    if (!cleanRoom) {
      setRoomCodeInput(codeToShare);
    }
    const url = buildInviteUrl(window.location.href, experience.id, codeToShare);
    const copied = await copyTextToClipboard(url);
    if (copied) {
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2200);
    }
  };

  const handleLaunchClick = () => {
    if (!experience) return;
    uiSound.playLaunch();
    onLaunch(experience, cleanRoom);
  };

  const contextualInfo = experience ? getContextualBannerCopy(experience) : null;

  const getDeviceStripMeta = (item: ExperienceEntry) => {
    if (item.deviceFit === 'pc-recommended') {
      return {
        headline: 'Recommended on PC, playable on Mobile',
        containerClass: 'bg-amber-500/[0.08] border-amber-400/28',
        titleClass: 'text-amber-200',
        iconClass: 'text-amber-300',
      };
    }
    if (item.deviceFit === 'mobile-first') {
      return {
        headline: 'Pocket Friendly · Smooth on Mobile & Desktop',
        containerClass: 'bg-emerald-500/[0.08] border-emerald-400/25',
        titleClass: 'text-emerald-200',
        iconClass: 'text-emerald-300',
      };
    }
    return {
      headline: 'PC & Mobile Ready · Full Touch Support',
      containerClass: 'bg-emerald-500/[0.06] border-emerald-400/22',
      titleClass: 'text-emerald-200',
      iconClass: 'text-emerald-300',
    };
  };

  return (
    <AnimatePresence>
      {experience && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-5 bg-black/78 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exhibit-modal-title"
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-2xl max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0e0e13] border-t sm:border border-white/[0.12] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.88)]"
          >
            {/* Mobile Drag Handle Bar */}
            <div className="sm:hidden shrink-0 pt-2.5 pb-1 flex justify-center bg-[#0a0a0f]" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Top-Right Action Cluster: Favorite Toggle + Close Button */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onToggleFavorite(experience.id);
                }}
                aria-label={
                  isFavorite
                    ? `Remove ${experience.title} from favorites`
                    : `Save ${experience.title} to favorites`
                }
                aria-pressed={isFavorite}
                className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border transition-all cursor-pointer backdrop-blur-sm ${
                  isFavorite
                    ? 'bg-zinc-100 border-white text-zinc-950'
                    : 'bg-[#07070a]/80 hover:bg-[#15151c] border-white/[0.12] text-zinc-300 hover:text-white'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-zinc-950' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onClose();
                }}
                aria-label="Close exhibit inspector"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#07070a]/80 hover:bg-[#15151c] border border-white/[0.12] text-zinc-300 hover:text-white transition-colors cursor-pointer backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal / Sheet Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {/* Visual Cover Header */}
              <div className="relative h-[168px] sm:h-[215px] overflow-hidden border-b border-white/[0.08]">
                <ExhibitArtwork
                  item={experience}
                  variant="spotlight"
                  className="h-full"
                  enableSlideshow={enableSlideshow}
                  interactiveIndicators
                  indicatorPosition="top-left"
                />
                <div className="absolute bottom-3 left-5 right-5 z-[4] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] bg-[#07070a]/82 border border-white/[0.12] px-2.5 py-1 rounded-md backdrop-blur-sm">
                    <span style={{ color: experience.accentColor }}>
                      {CATEGORY_LABELS[experience.category]}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">·</span>
                    <span className="text-zinc-200">{experience.modeBadge}</span>
                  </div>

                  {experience.sourceRepo && (
                    <a
                      href={experience.sourceRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => uiSound.playClick()}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded-md bg-[#07070a]/82 hover:bg-[#15151c] border border-white/[0.12] text-zinc-200 hover:text-white transition-colors backdrop-blur-sm"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="px-5 sm:px-7 py-5">
                {/* Title & Year */}
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2
                    id="exhibit-modal-title"
                    className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    {experience.title}
                  </h2>
                  {experience.year && (
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {experience.year}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs sm:text-sm font-medium" style={{ color: experience.accentColor }}>
                  {experience.genre} · {experience.playerCount}
                </p>

                {/* Vibes & Session Length Row */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#15151c] border border-white/[0.08] text-zinc-200">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{experience.sessionLength}</span>
                  </span>
                  {experience.vibes.map((vibe) => (
                    <span
                      key={vibe}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.08] text-zinc-300"
                    >
                      {VIBE_LABELS[vibe]}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {experience.description}
                </p>

                {/* Clear Device Recommendation Strip above Controls */}
                {(() => {
                  const strip = getDeviceStripMeta(experience);
                  return (
                    <div
                      data-testid="device-recommendation-strip"
                      className={`mt-4 rounded-xl border p-3.5 flex items-start gap-3 ${strip.containerClass}`}
                    >
                      <div className="mt-0.5 flex items-center gap-1 shrink-0">
                        {experience.deviceFit === 'pc-recommended' && (
                          <Monitor className={`w-4 h-4 ${strip.iconClass}`} />
                        )}
                        {experience.deviceFit === 'cross-platform' && (
                          <>
                            <Monitor className={`w-4 h-4 ${strip.iconClass}`} />
                            <Smartphone className={`w-4 h-4 ${strip.iconClass}`} />
                          </>
                        )}
                        {experience.deviceFit === 'mobile-first' && (
                          <Smartphone className={`w-4 h-4 ${strip.iconClass}`} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold ${strip.titleClass}`}>
                          {strip.headline}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-300/90 leading-relaxed">
                          {experience.deviceNote}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {/* Desktop vs Mobile Touch Controls Breakdown */}
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
                      <Monitor className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span>Desktop Controls</span>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {experience.desktopControls}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
                      <Smartphone className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span>Mobile Touch Controls</span>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {experience.mobileControls}
                    </p>
                  </div>
                </div>

                {/* Multiplayer Room Setup OR Tailored Non-Multiplayer Info Bar */}
                {isMultiplayer ? (
                  <div
                    data-testid="multiplayer-room-section"
                    className="mt-4 rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <label
                        htmlFor="room-code-input"
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100"
                      >
                        <Users className="w-4 h-4 text-amber-400" />
                        <span>
                          {isDirectRoomInvite
                            ? 'Friend Room Invite Ready'
                            : 'Multiplayer Room Code (Optional)'}
                        </span>
                      </label>
                      <span className="font-mono text-[11px] text-zinc-500">Blank = Solo</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        id="room-code-input"
                        type="text"
                        value={roomCodeInput}
                        onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase().slice(0, 12))}
                        placeholder="e.g. 7K4Q"
                        autoComplete="off"
                        className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-[#07070a] border border-white/[0.1] px-3.5 py-2 text-sm font-mono tracking-widest text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/35"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          setRoomCodeInput(generateRoomCode());
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Shuffle className="w-3.5 h-3.5 text-amber-400" />
                        <span>New Room</span>
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-zinc-400 truncate">
                        {cleanRoom
                          ? `Launches directly into room ${cleanRoom}`
                          : 'Share a room code to play live with friends'}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedInvite ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Invite Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  contextualInfo && (
                    <div
                      data-testid="solo-mode-section"
                      className="mt-4 rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5 flex items-start gap-3"
                    >
                      <div className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] shrink-0">
                        {experience.category === 'simulations' ? (
                          <Compass className="w-4 h-4" style={{ color: experience.accentColor }} />
                        ) : experience.category === 'toys' ? (
                          <Sparkles className="w-4 h-4" style={{ color: experience.accentColor }} />
                        ) : (
                          <Gamepad2 className="w-4 h-4" style={{ color: experience.accentColor }} />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-zinc-100">{contextualInfo.title}</p>
                        <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                          {contextualInfo.subtitle}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Sticky Thumb-Friendly Action Bar */}
            <div
              className="shrink-0 px-5 sm:px-7 py-3.5 bg-[#0a0a0f]/95 border-t border-white/[0.08] flex items-center gap-3"
              style={{
                paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  onClose();
                }}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#15151c] hover:bg-white/[0.1] border border-white/[0.1] text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLaunchClick}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm sm:text-base shadow-[0_0_30px_rgba(255,255,255,0.16)] transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-zinc-950" />
                <span>{cleanRoom ? `Join Room ${cleanRoom}` : 'Launch Experience'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
