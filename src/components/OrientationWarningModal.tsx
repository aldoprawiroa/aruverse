import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Smartphone, X } from 'lucide-react';
import type { ExperienceEntry } from '../data/experiences';
import { uiSound } from '../utils/uiSound';

interface OrientationWarningModalProps {
  experience: ExperienceEntry | null;
  onContinue: () => void;
  onCancel: () => void;
}

/**
 * Two-step mobile landscape orientation guidance modal in ARUVERSE obsidian editorial style:
 * - Popup 1 (Warning): Explains that the world plays best sideways (landscape), detects live
 *   rotation to landscape, and provides LEFT (primary) "I Understand & Continue" and RIGHT
 *   (secondary) "I Don't Understand".
 * - Popup 2 (Visual Guide): Animated phone rotation illustration (Portrait -> Rotate -> Landscape)
 *   with a single "Got It" button that returns directly back to Popup 1.
 */
export const OrientationWarningModal: React.FC<OrientationWarningModalProps> = ({
  experience,
  onContinue,
  onCancel,
}) => {
  const [step, setStep] = useState<'warning' | 'guide'>('warning');
  const [isLandscapeNow, setIsLandscapeNow] = useState(false);

  useEffect(() => {
    if (!experience) return;
    setStep('warning');

    const checkOrientation = () => {
      setIsLandscapeNow(window.innerWidth > window.innerHeight);
    };
    checkOrientation();

    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, [experience]);

  useEffect(() => {
    if (!experience) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (step === 'guide') {
          setStep('warning');
        } else {
          onCancel();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [experience, step, onCancel]);

  return (
    <AnimatePresence>
      {experience && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 sm:p-4"
          onClick={() => {
            if (step === 'guide') {
              setStep('warning');
            } else {
              onCancel();
            }
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="orientation-modal-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0b0b10] border-t sm:border border-white/[0.1] overflow-hidden shadow-[0_32px_96px_rgba(0,0,0,0.92)]"
            style={{
              paddingBottom: 'max(1.35rem, env(safe-area-inset-bottom))',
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

            <div
              className="sm:hidden relative z-10 pt-3 pb-1 flex justify-center"
              aria-hidden="true"
            >
              <div className="w-10 h-1 rounded-full bg-white/15" />
            </div>

            <div className="relative z-10 px-5 sm:px-6 pt-4 sm:pt-6 pb-1">
              <AnimatePresence mode="wait" initial={false}>
                {step === 'warning' ? (
                  <motion.div
                    key="step-warning"
                    data-testid="orientation-warning-modal"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.16 }}
                  >
                    {/* Editorial Index Stamp Row */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-zinc-400 truncate">
                        ORIENTATION NOTICE · {experience.shortTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          uiSound.playClick();
                          onCancel();
                        }}
                        aria-label="Cancel launch"
                        className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] -mr-2 -mt-1 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <h2
                      id="orientation-modal-title"
                      className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug"
                    >
                      Best Played Sideways (Landscape)
                    </h2>

                    <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                      This world plays much better when you rotate your phone horizontally.
                    </p>

                    {/* Live Orientation Detection Feedback */}
                    <div className="mt-4">
                      {isLandscapeNow ? (
                        <div
                          data-testid="landscape-detected-badge"
                          className="inline-flex items-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/35 text-xs font-semibold text-emerald-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Landscape detected! Ready to launch</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl bg-white/[0.025] border border-white/[0.08] text-xs text-zinc-400">
                          <Smartphone className="w-4 h-4 text-zinc-400 -rotate-90 shrink-0" />
                          <span>
                            Turn your device sideways for the widest view and full controls.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* EXACT BUTTON PLACEMENT: LEFT = Primary Continue, RIGHT = Secondary Help Guide */}
                    <div className="mt-6 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        data-testid="orientation-continue-btn"
                        onClick={() => {
                          uiSound.playLaunch();
                          onContinue();
                        }}
                        className="min-h-[48px] px-3 py-2.5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-xs sm:text-sm leading-tight shadow-[0_0_24px_rgba(255,255,255,0.12)] transition-all cursor-pointer"
                      >
                        I Understand &amp; Continue
                      </button>

                      <button
                        type="button"
                        data-testid="orientation-help-btn"
                        onClick={() => {
                          uiSound.playClick();
                          setStep('guide');
                        }}
                        className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#15151c] hover:bg-white/[0.1] active:scale-[0.98] border border-white/[0.12] text-zinc-200 hover:text-white font-medium text-xs sm:text-sm leading-tight transition-all cursor-pointer"
                      >
                        I Don&apos;t Understand
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-guide"
                    data-testid="orientation-guide-modal"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="text-center">
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-400">
                        VISUAL ROTATION GUIDE
                      </p>
                      <h2
                        id="orientation-modal-title"
                        className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white"
                      >
                        Turn Your Phone Sideways
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        Hold your phone horizontally so the screen stretches into widescreen mode.
                      </p>
                    </div>

                    {/* Animated Visual Phone Rotation Stage (Portrait -> Rotate -> Landscape) */}
                    <div
                      aria-hidden="true"
                      className="mt-5 relative h-[206px] rounded-2xl bg-[#07070a] border border-white/[0.08] overflow-hidden flex items-center justify-center"
                    >
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.14) 0%, rgba(7, 7, 10, 0) 70%)',
                        }}
                      />

                      <svg
                        viewBox="0 0 260 190"
                        className="absolute inset-0 w-full h-full pointer-events-none animate-guide-arrow"
                        fill="none"
                      >
                        <defs>
                          <linearGradient id="rotateArrowGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 176 46 A 64 64 0 0 0 82 54"
                          stroke="url(#rotateArrowGrad)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray="6 6"
                        />
                        <path
                          d="M 88 42 L 77 56 L 94 60"
                          stroke="#38bdf8"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      <div className="animate-phone-rotate relative w-[76px] h-[136px] rounded-[18px] bg-[#15151c] border-2 border-zinc-200/80 shadow-[0_12px_36px_rgba(0,0,0,0.75)] p-1.5 flex flex-col">
                        <div className="w-6 h-1 rounded-full bg-zinc-600 mx-auto mb-1.5 shrink-0" />
                        <div className="relative flex-1 rounded-[10px] bg-gradient-to-br from-sky-500/25 via-[#0b0d14] to-amber-400/20 border border-white/[0.1] overflow-hidden flex flex-col justify-between p-2">
                          <div className="flex items-center justify-between">
                            <span className="w-2 h-2 rounded-full bg-sky-400" />
                            <span className="w-6 h-1 rounded-full bg-white/30" />
                          </div>
                          <div className="my-auto flex flex-col items-center gap-1">
                            <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
                              <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[7px] border-l-sky-300 ml-0.5" />
                            </div>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                            <div className="h-full w-2/3 rounded-full bg-sky-400/80" />
                          </div>
                        </div>
                      </div>

                      <div className="animate-guide-landscape-badge absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-500/18 border border-emerald-400/40 font-mono text-[10px] text-emerald-200 whitespace-nowrap">
                        Widescreen Landscape Ready
                      </div>
                    </div>

                    <div className="mt-3.5 grid grid-cols-3 gap-2 text-center font-mono text-[11px] text-zinc-400">
                      <div className="py-1.5 px-2 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                        1. Portrait
                      </div>
                      <div className="py-1.5 px-2 rounded-lg bg-sky-500/10 border border-sky-400/25 text-sky-200">
                        2. Rotate 90°
                      </div>
                      <div className="py-1.5 px-2 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-200">
                        3. Landscape
                      </div>
                    </div>

                    {/* EXACTLY ONE BUTTON AT BOTTOM: Returns directly back to Popup 1 */}
                    <button
                      type="button"
                      data-testid="orientation-got-it-btn"
                      onClick={() => {
                        uiSound.playClick();
                        setStep('warning');
                      }}
                      className="mt-5 w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm transition-all cursor-pointer"
                    >
                      Got It
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
