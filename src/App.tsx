import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EXPERIENCES, type ExperienceEntry } from './data/experiences';
import { parsePortalDeepLink, type PortalStage } from './utils/portalLogic';
import { uiSound } from './utils/uiSound';
import { LabBackdrop } from './components/LabBackdrop';
import { EntranceGate } from './components/EntranceGate';
import { MuseumHeader } from './components/MuseumHeader';
import { ExhibitionHub } from './components/ExhibitionHub';
import { ExperienceModal } from './components/ExperienceModal';
import { ExperiencePlayer } from './components/ExperiencePlayer';

function clearPortalQueryParams() {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('game');
    url.searchParams.delete('exp');
    url.searchParams.delete('room');
    url.searchParams.delete('launch');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history errors in sandboxed iframes
  }
}

export default function App() {
  const initialDeepLink = parsePortalDeepLink(
    typeof window !== 'undefined' ? window.location.search : '',
    EXPERIENCES
  );

  const [stage, setStage] = useState<PortalStage>(initialDeepLink.initialStage);
  const [modalExperience, setModalExperience] = useState<ExperienceEntry | null>(
    initialDeepLink.initialStage === 'hub' ? initialDeepLink.selectedGame : null
  );
  const [activeExperience, setActiveExperience] = useState<ExperienceEntry | null>(
    initialDeepLink.initialStage === 'in-game' ? initialDeepLink.selectedGame : null
  );
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(initialDeepLink.roomCode);
  const [isDirectInvite, setIsDirectInvite] = useState<boolean>(
    initialDeepLink.isDirectRoomInvite
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => uiSound.isEnabled());
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(false);
  const [ambientTheme, setAmbientTheme] = useState<{ auraColor: string; accentColor: string }>({
    auraColor: EXPERIENCES[0].auraColor,
    accentColor: EXPERIENCES[0].accentColor,
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (isCoarsePointer || stage === 'in-game') return;
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setMouseOffset({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isCoarsePointer, stage]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      uiSound.setEnabled(next);
      return next;
    });
  }, []);

  const handleActiveExperienceChange = useCallback((item: ExperienceEntry) => {
    setAmbientTheme((prev) =>
      prev.auraColor === item.auraColor && prev.accentColor === item.accentColor
        ? prev
        : { auraColor: item.auraColor, accentColor: item.accentColor }
    );
  }, []);

  const handleSelectExperience = useCallback((item: ExperienceEntry) => {
    setModalExperience(item);
    setAmbientTheme({ auraColor: item.auraColor, accentColor: item.accentColor });
    setIsDirectInvite(false);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalExperience(null);
    setActiveRoomCode(null);
    setIsDirectInvite(false);
    clearPortalQueryParams();
  }, []);

  const handleLaunchExperience = useCallback((item: ExperienceEntry, roomCode: string | null) => {
    const effectiveRoom = item.supportsMultiplayer ? roomCode : null;
    setModalExperience(null);
    setActiveExperience(item);
    setActiveRoomCode(effectiveRoom);
    setStage('in-game');

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('game', item.id);
      if (effectiveRoom) {
        url.searchParams.set('room', effectiveRoom);
      } else {
        url.searchParams.delete('room');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history errors in sandboxed iframes
    }
  }, []);

  const handleExitExperience = useCallback(() => {
    setActiveExperience(null);
    setActiveRoomCode(null);
    setIsDirectInvite(false);
    setStage('hub');
    clearPortalQueryParams();
  }, []);

  const handleFocusSearch = useCallback(() => {
    if (searchInputRef.current) {
      searchInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchInputRef.current.focus();
    }
  }, []);

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#07070a] text-zinc-100 overflow-x-clip">
      {/* Architectural Obsidian Lab Backdrop with Dynamic Adaptive Aura */}
      {stage !== 'in-game' && (
        <LabBackdrop
          mouseOffset={mouseOffset}
          activeAuraColor={ambientTheme.auraColor}
          activeAccentColor={ambientTheme.accentColor}
          isCoarsePointer={isCoarsePointer}
        />
      )}

      {/* Phase 2 Floating Glass Header (hidden on Entrance Gate and Full-Viewport Player) */}
      {stage === 'hub' && (
        <MuseumHeader
          onReturnToGate={() => {
            handleCloseModal();
            setStage('welcome');
          }}
          onFocusSearch={handleFocusSearch}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* Two-Phase Spatial Flow */}
      <AnimatePresence mode="wait">
        {stage === 'welcome' && (
          <motion.div
            key="aruverse-gate"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          >
            <EntranceGate
              onEnter={() => setStage('hub')}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
            />
          </motion.div>
        )}

        {stage === 'hub' && (
          <motion.div
            key="aruverse-hub"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            <ExhibitionHub
              onSelectExperience={handleSelectExperience}
              onActiveExperienceChange={handleActiveExperienceChange}
              searchInputRef={searchInputRef}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exhibit Inspector & Launch Modal (Centered on Desktop, Bottom Sheet on Mobile) */}
      <ExperienceModal
        experience={modalExperience}
        initialRoomCode={activeRoomCode}
        isDirectRoomInvite={isDirectInvite}
        onClose={handleCloseModal}
        onLaunch={handleLaunchExperience}
      />

      {/* Full-Viewport Experience Player */}
      <AnimatePresence>
        {stage === 'in-game' && activeExperience && (
          <ExperiencePlayer
            key={`${activeExperience.id}-${activeRoomCode ?? 'solo'}`}
            experience={activeExperience}
            roomCode={activeRoomCode}
            onExit={handleExitExperience}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
