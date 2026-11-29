import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import { sanitizePlayerName } from '../utils/userProfile';
import { uiSound } from '../utils/uiSound';

interface WelcomeNameModalProps {
  open: boolean;
  avatarColor: string;
  onSaveName: (name: string) => void;
  onDismiss: (dontShowAgain: boolean) => void;
}

/**
 * Bespoke obsidian editorial player-identity prompt shown once per browser session
 * when no default player name is saved and permanent opt-out is disabled.
 */
export const WelcomeNameModal: React.FC<WelcomeNameModalProps> = ({
  open,
  avatarColor,
  onSaveName,
  onDismiss,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dontShowAgainRef = useRef(dontShowAgain);
  dontShowAgainRef.current = dontShowAgain;

  useEffect(() => {
    if (!open) return;
    setNameInput('');
    setDontShowAgain(false);
    setShowEmptyHint(false);
    const timer = window.setTimeout(() => {
      if (window.innerWidth >= 640) {
        inputRef.current?.focus();
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss(dontShowAgainRef.current);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onDismiss]);

  const cleaned = sanitizePlayerName(nameInput);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleaned) {
      setShowEmptyHint(true);
      inputRef.current?.focus();
      return;
    }
    uiSound.playClick();
    onSaveName(cleaned);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/82 sm:p-5"
          onClick={() => onDismiss(dontShowAgain)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-name-title"
            data-testid="welcome-name-modal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-[464px] rounded-t-3xl sm:rounded-2xl bg-[#0b0b10] border-t sm:border border-white/[0.1] overflow-hidden shadow-[0_32px_96px_rgba(0,0,0,0.92)]"
            style={{
              paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
            }}
          >
            {/* Subtle 1px Top Architectural Hairline Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <div
              aria-hidden="true"
              className="obsidian-grain pointer-events-none absolute inset-0 opacity-60"
            />

            {/* Mobile Drag Handle */}
            <div
              className="sm:hidden relative z-10 pt-3 pb-1 flex justify-center"
              aria-hidden="true"
            >
              <div className="w-10 h-1 rounded-full bg-white/15" />
            </div>

            <div className="relative z-10 px-6 sm:px-7 pt-5 sm:pt-7 pb-1">
              {/* Top Meta Index Row */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-zinc-400 uppercase">
                  PLAYER IDENTITY · OPTIONAL
                </span>
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onDismiss(dontShowAgain);
                  }}
                  aria-label="Close player name prompt"
                  className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] -mr-2 -mt-1 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Confident Editorial Heading */}
              <h2
                id="welcome-name-title"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white leading-tight"
              >
                Set a default player name
              </h2>

              <form onSubmit={handleSubmit} className="mt-5">
                {/* Input Header with Live Architectural Identity Preview */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <label
                      htmlFor="welcome-player-name-input"
                      className="text-xs font-medium text-zinc-400 shrink-0"
                    >
                      Handle
                    </label>
                    <span
                      data-testid="welcome-identity-preview"
                      className="inline-flex items-center gap-1.5 max-w-[230px] px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.08] font-mono text-[10px] text-zinc-200"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: avatarColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cleaned || 'Guest'}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-500 shrink-0">LOCAL PROFILE</span>
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
                    {nameInput.length}/20
                  </span>
                </div>

                <input
                  ref={inputRef}
                  id="welcome-player-name-input"
                  type="text"
                  maxLength={20}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (showEmptyHint) setShowEmptyHint(false);
                  }}
                  placeholder="Enter display name"
                  autoComplete="nickname"
                  className="w-full min-h-[46px] rounded-xl bg-[#07070a] border border-white/[0.1] focus:border-white/35 focus:outline-none px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 transition-colors"
                />

                {showEmptyHint && (
                  <p className="mt-2 text-xs text-zinc-300">
                    Type a name above, or choose Continue as Guest below.
                  </p>
                )}

                {/* Clear Editorial Recommendation Note */}
                <div className="mt-4 rounded-r-lg border-l-2 border-white/25 bg-white/[0.025] px-3.5 py-3">
                  <p className="text-xs text-zinc-300/90 leading-relaxed">
                    Recommended for multiplayer rooms, friend lobbies, and tracking your personal
                    play history across ARUVERSE. You can still change your name inside any game or
                    anytime in Profile &amp; Settings.
                  </p>
                </div>

                {/* Tactile "Don't show this again" Checkbox Row */}
                <label className="mt-4 flex items-start gap-3 min-h-[44px] py-1.5 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    data-testid="dont-show-again-checkbox"
                    checked={dontShowAgain}
                    onChange={(e) => {
                      uiSound.playClick();
                      setDontShowAgain(e.target.checked);
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex items-center justify-center w-[18px] h-[18px] rounded-md border transition-colors shrink-0 ${
                      dontShowAgain
                        ? 'bg-zinc-100 border-white text-zinc-950'
                        : 'bg-[#07070a] border-white/[0.2] group-hover:border-white/40'
                    }`}
                  >
                    {dontShowAgain && <Check className="w-3 h-3 stroke-[2.8]" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-zinc-200 group-hover:text-white transition-colors">
                      Don&apos;t show this again
                    </span>
                    <span className="block mt-0.5 text-[11px] text-zinc-500 leading-snug">
                      Otherwise this prompt appears once each time you start a new browser session.
                    </span>
                  </span>
                </label>

                {/* Clean Asymmetric Editorial Footer */}
                <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    data-testid="welcome-guest-btn"
                    onClick={() => {
                      uiSound.playClick();
                      onDismiss(dontShowAgain);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Continue as Guest
                  </button>

                  <button
                    type="submit"
                    data-testid="welcome-save-btn"
                    className={`min-h-[44px] px-5 py-2.5 rounded-xl font-display font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                      cleaned
                        ? 'bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.12)]'
                        : 'bg-zinc-200/85 hover:bg-zinc-100 active:scale-[0.98] text-zinc-950'
                    }`}
                  >
                    Save &amp; Enter
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
