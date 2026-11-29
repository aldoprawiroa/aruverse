import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { EXPERIENCES, PORTAL_CONFIG } from '../data/experiences';
import { getCatalogCounts } from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';

interface EntranceGateProps {
  onEnter: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isDiving?: boolean;
}

/**
 * Phase 1: Cinematic Entrance Gate (100dvh).
 * No top navigation bar: subtle monospace edition stamp in the top-left,
 * 44x44px sound toggle in the top-right, monumental display lockup,
 * single primary Enter Aruverse CTA, and live catalog breakdown strip.
 */
export const EntranceGate: React.FC<EntranceGateProps> = ({
  onEnter,
  soundEnabled,
  onToggleSound,
  isDiving = false,
}) => {
  const counts = getCatalogCounts(EXPERIENCES);

  const handleEnter = () => {
    uiSound.playLaunch();
    onEnter();
  };

  return (
    <section
      aria-label="ARUVERSE Entrance Gate"
      className="relative z-10 flex flex-col justify-between min-h-[100dvh] w-full overflow-x-clip px-5 sm:px-8 lg:px-12"
      style={{
        paddingTop: 'max(1.25rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Minimal Corner Utility Row with zero nav tabs */}
      <div className="flex items-center justify-between w-full max-w-[1440px] mx-auto">
        <span className="font-mono text-[11px] sm:text-xs tracking-[0.2em] text-zinc-400 whitespace-nowrap">
          {PORTAL_CONFIG.editionStamp}
        </span>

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
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#0e0e13]/85 hover:bg-[#15151c] border border-white/[0.08] text-zinc-300 hover:text-white transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {soundEnabled ? (
            <Volume2 className="w-[18px] h-[18px]" />
          ) : (
            <VolumeX className="w-[18px] h-[18px] text-zinc-500" />
          )}
        </button>
      </div>

      {/* Centerpiece Editorial Lockup */}
      <div className="relative flex-1 flex flex-col items-center justify-center text-center my-8 max-w-3xl mx-auto">
        {/* Subtle Architectural Orbital Ring Framing the Wordmark */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full border border-white/[0.05] animate-orbit-slow transition-transform duration-500 ease-out ${
            isDiving ? 'scale-105 border-white/[0.1]' : ''
          }`}
          style={{ '--orbit-dur': '72s' } as React.CSSProperties}
        >
          <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-sky-400/80" />
          <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-400/70" />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-mono text-xs sm:text-[13px] text-zinc-400 tracking-wide"
        >
          {counts.all} Playable Worlds · Instant Browser Access
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 font-display font-extrabold tracking-[0.14em] text-white leading-[1.02]"
          style={{
            fontSize: 'clamp(3rem, 9.5vw, 6.5rem)',
            textWrap: 'balance',
          }}
        >
          {PORTAL_CONFIG.brandTitle}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 text-sm sm:text-base lg:text-lg text-zinc-400 max-w-xl leading-relaxed px-2"
        >
          {PORTAL_CONFIG.gateSubtitle}
        </motion.p>

        {/* Single Focused Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex items-center justify-center w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={handleEnter}
            onMouseEnter={() => uiSound.playHover()}
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[50px] px-9 py-3 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-sm sm:text-base shadow-[0_0_40px_rgba(255,255,255,0.18)] hover:shadow-[0_0_52px_rgba(255,255,255,0.28)] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white"
          >
            <span>{PORTAL_CONFIG.ctaLabel}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Live Catalog Breakdown Micro-Strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="w-full max-w-[1440px] mx-auto border-t border-white/[0.07] pt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-mono text-zinc-400 tabular-nums"
      >
        <span>{counts.games} {counts.games === 1 ? 'Game' : 'Games'}</span>
        <span aria-hidden="true" className="text-zinc-700">·</span>
        <span>{counts.simulations} {counts.simulations === 1 ? '3D Simulation' : 'Simulations'}</span>
        <span aria-hidden="true" className="text-zinc-700">·</span>
        <span>{counts.sandboxes} {counts.sandboxes === 1 ? 'Sandbox' : 'Sandboxes'}</span>
        <span aria-hidden="true" className="text-zinc-700">·</span>
        <span>{counts.toys} {counts.toys === 1 ? 'Physics Toy' : 'Physics Toys'}</span>
      </motion.div>
    </section>
  );
};
