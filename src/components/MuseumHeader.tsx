import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Users,
  Volume2,
  VolumeX,
  X,
  Link2,
  Hash,
  Gamepad2,
  Bookmark,
  User,
} from 'lucide-react';
import { PORTAL_CONFIG } from '../data/experiences';
import type { HubMode } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';

interface MuseumHeaderProps {
  hubMode: HubMode;
  totalPlayableCount: number;
  favoriteCount: number;
  favoritesActive: boolean;
  playerName: string;
  avatarColor: string;
  onChangeMode: (mode: HubMode) => void;
  onToggleFavoritesView: () => void;
  onReturnToGate: () => void;
  onFocusSearch: () => void;
  onOpenProfile: () => void;
  onGuideOpenChange?: (open: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

/**
 * Minimal floating obsidian glass header for Phase 2 (Discover & Library Storefront).
 * Left: ARUVERSE wordmark (returns to Entrance Gate).
 * Center (sm+ / compact inline strip on mobile): Clean 2-pill mode switch (Discover | Library).
 * Right: Quick Search, Saved Favorites toggle with live count, Multiplayer Guide, and Sound toggle.
 */
export const MuseumHeader: React.FC<MuseumHeaderProps> = ({
  hubMode,
  totalPlayableCount,
  favoriteCount,
  favoritesActive,
  playerName,
  avatarColor,
  onChangeMode,
  onToggleFavoritesView,
  onReturnToGate,
  onFocusSearch,
  onOpenProfile,
  onGuideOpenChange,
  soundEnabled,
  onToggleSound,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    onGuideOpenChange?.(showGuide);
  }, [showGuide, onGuideOpenChange]);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  const renderModeSwitch = (compact = false) => (
    <div
      role="tablist"
      aria-label="Storefront view mode"
      className={`p-1 rounded-xl bg-[#0e0e13] border border-white/[0.08] ${
        compact ? 'grid grid-cols-2 w-full' : 'inline-flex items-center'
      }`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={hubMode === 'discover'}
        onClick={() => {
          uiSound.playClick();
          onChangeMode('discover');
        }}
        className={`inline-flex items-center justify-center rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          compact ? 'min-h-[34px] px-3' : 'min-h-[36px] px-4'
        } ${
          hubMode === 'discover'
            ? 'bg-zinc-100 text-zinc-950 font-semibold'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        Discover
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={hubMode === 'library'}
        onClick={() => {
          uiSound.playClick();
          onChangeMode('library');
        }}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          compact ? 'min-h-[34px] px-3' : 'min-h-[36px] px-4'
        } ${
          hubMode === 'library'
            ? 'bg-zinc-100 text-zinc-950 font-semibold'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        <span>Library</span>
        <span
          className={`font-mono text-[11px] tabular-nums ${
            hubMode === 'library' ? 'text-zinc-600' : 'text-zinc-500'
          }`}
        >
          ({totalPlayableCount})
        </span>
      </button>
    </div>
  );

  return (
    <>
      <header
        className="sticky top-0 z-30 w-full bg-[#07070a]/86 backdrop-blur-md border-b border-white/[0.08]"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-[58px] flex items-center justify-between gap-3">
          {/* Left: Clean Brand Wordmark */}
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

          {/* Center (sm+): Discover | Library Mode Switch */}
          <div className="hidden sm:flex items-center justify-center">
            {renderModeSwitch(false)}
          </div>

          {/* Right: Search, Saved Favorites, Multiplayer Guide, Sound Toggle, Profile */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onFocusSearch();
              }}
              aria-label="Search experiences"
              className="inline-flex items-center justify-center gap-2 min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] px-2 lg:px-3 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline text-xs font-medium text-zinc-400">Search</span>
              <kbd className="hidden xl:inline-block font-mono text-[10px] text-zinc-500 border border-white/[0.09] rounded px-1.5 py-0.5 leading-none">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                uiSound.playClick();
                onToggleFavoritesView();
              }}
              aria-label={`Saved favorites (${favoriteCount})`}
              aria-pressed={favoritesActive}
              className={`relative inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] px-2 lg:px-3 rounded-xl border transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                favoritesActive
                  ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                  : 'bg-[#0e0e13] hover:bg-[#15151c] border-white/[0.08] text-zinc-300 hover:text-white'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 shrink-0 ${favoritesActive ? 'fill-zinc-950' : ''}`}
              />
              <span className="hidden lg:inline text-xs font-medium">Saved</span>
              {favoriteCount > 0 && (
                <span
                  data-testid="header-favorites-count"
                  className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded-full leading-none ${
                    favoritesActive
                      ? 'bg-zinc-950/15 text-zinc-950'
                      : 'bg-white/[0.1] text-zinc-100'
                  }`}
                >
                  {favoriteCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                uiSound.playSwoosh();
                setShowGuide(true);
              }}
              aria-label="Multiplayer guide"
              className="inline-flex items-center justify-center gap-2 min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] px-2 lg:px-3 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline text-xs font-medium">Multiplayer</span>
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
              className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.98] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {soundEnabled ? (
                <Volume2 className="w-[18px] h-[18px]" />
              ) : (
                <VolumeX className="w-[18px] h-[18px] text-zinc-500" />
              )}
            </button>

            {/* Profile & Settings Trigger */}
            <button
              type="button"
              data-testid="header-profile-btn"
              onClick={() => {
                uiSound.playSwoosh();
                onOpenProfile();
              }}
              aria-label={
                playerName
                  ? `Open Profile and Settings for ${playerName}`
                  : 'Open Profile and Settings'
              }
              className="inline-flex items-center justify-center gap-2 min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] px-2 sm:px-3 rounded-xl bg-[#0e0e13] hover:bg-[#15151c] border border-white/[0.1] hover:border-white/[0.18] text-zinc-200 hover:text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/15"
                style={{ backgroundColor: avatarColor }}
                aria-hidden="true"
              />
              <span className="hidden sm:inline max-w-[96px] truncate text-xs font-medium">
                {playerName || 'Profile'}
              </span>
              <User className="sm:hidden w-3.5 h-3.5 text-zinc-300 shrink-0" />
            </button>
          </div>
        </div>

        {/* Compact Mobile Mode Switch Strip (< 640px) */}
        <div className="sm:hidden px-4 pb-2.5 pt-0.5">
          {renderModeSwitch(true)}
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
                      Browse the Play Together shelf for live 2-6 player rooms including Hill Climb Racing, Mont Blanc Descent, Crater Clash, Lava Tiles, and Gilded Bluff.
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
