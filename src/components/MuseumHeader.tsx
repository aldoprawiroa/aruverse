import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Users, Volume2, VolumeX, X, Link2, Hash, Gamepad2 } from 'lucide-react';
import { PORTAL_CONFIG } from '../data/experiences';
import { uiSound } from '../utils/uiSound';

interface MuseumHeaderProps {
  onReturnToGate: () => void;
  onFocusSearch: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

/**
 * Ultra-minimal floating obsidian glass header for Phase 2 (Exhibition Hub).
 * Zero nav tabs: Brand wordmark on left (returns to Entrance Gate),
 * Quick Search, Multiplayer Guide trigger, and Sound Toggle on right.
 */
export const MuseumHeader: React.FC<MuseumHeaderProps> = ({
  onReturnToGate,
  onFocusSearch,
  soundEnabled,
  onToggleSound,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  return (
    <>
      <header
        className="sticky top-0 z-30 w-full bg-[#07070a]/82 backdrop-blur-md border-b border-white/[0.08]"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-[58px] flex items-center justify-between gap-4">
          {/* Left: Clean Brand Wordmark (returns smoothly to Entrance Gate) */}
          <button
            type="button"
            onClick={() => {
              uiSound.playClick();
              onReturnToGate();
            }}
            aria-label="Return to ARUVERSE entrance gate"
            className="inline-flex items-center min-h-[44px] pr-2 font-display font-extrabold text-sm sm:text-base tracking-[0.18em] text-white hover:text-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-lg"
          >
            {PORTAL_CONFIG.brandTitle}
          </button>

          {/* Right: Quick Search, Multiplayer Guide, Sound Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onFocusSearch();
              }}
              aria-label="Search experiences"
              className="inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline text-xs font-medium text-zinc-400">Search</span>
              <kbd className="hidden md:inline-block font-mono text-[10px] text-zinc-500 border border-white/[0.09] rounded px-1.5 py-0.5 leading-none">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                uiSound.playSwoosh();
                setShowGuide(true);
              }}
              aria-label="Multiplayer guide"
              className="inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline text-xs font-medium">Multiplayer Guide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleSound();
                if (!soundEnabled) {
                  setTimeout(() => uiSound.playClick(), 25);
                }
              }}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundEnabled}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {soundEnabled ? (
                <Volume2 className="w-[18px] h-[18px]" />
              ) : (
                <VolumeX className="w-[18px] h-[18px] text-zinc-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Multiplayer Guide Modal (Centered on Desktop, Bottom Sheet on Mobile) */}
      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="mp-guide-title"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0e0e13] border-t sm:border border-white/[0.1] p-6 shadow-2xl"
              style={{
                paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
              }}
            >
              <div className="sm:hidden w-10 h-1 rounded-full bg-white/15 mx-auto mb-4" aria-hidden="true" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-zinc-500 tracking-wider">
                    MULTIPLAYER ROOM CODES
                  </p>
                  <h2 id="mp-guide-title" className="mt-1 font-display text-xl font-bold text-white">
                    Playing with Friends
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    setShowGuide(false);
                  }}
                  aria-label="Close multiplayer guide"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm text-zinc-300">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-200 shrink-0">
                    <Gamepad2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">1. Pick a multiplayer world</p>
                    <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                      Filter by Multiplayer Only to browse titles with live 2-6 player rooms like Hill Climb Racing, Mont Blanc Descent, Crater Clash, Lava Tiles, and Gilded Bluff.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-200 shrink-0">
                    <Hash className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">2. Create or enter a Room Code</p>
                    <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                      Generate a 4-character room code in the launch sheet, or create one inside the game and ARUVERSE automatically syncs your active room.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-200 shrink-0">
                    <Link2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">3. Share the direct invite link</p>
                    <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                      Tap Copy Invite Link to send a <code className="font-mono text-zinc-200">?game=...&amp;room=...</code> URL that drops friends straight into your room.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setShowGuide(false);
                }}
                className="mt-6 w-full min-h-[46px] rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-display font-bold text-sm transition-colors cursor-pointer active:scale-[0.98]"
              >
                Got It
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
