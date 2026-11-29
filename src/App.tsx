import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  EXPERIENCES,
  type ExperienceEntry,
  type ExperienceVibe,
} from './data/experiences';
import {
  DEFAULT_FILTER_CRITERIA,
  getCatalogCounts,
  parsePortalDeepLink,
  shouldShowLandscapeWarning,
  type FilterCriteria,
  type HubMode,
  type PortalStage,
} from './utils/portalLogic';
import {
  clearProfileStatsAndHistory,
  createDefaultUserProfile,
  isNamePromptDismissedThisSession,
  loadUserProfile,
  markNamePromptDismissedThisSession,
  recordSessionInProfile,
  sanitizePlayerName,
  saveUserProfile,
  shouldShowWelcomeNamePrompt,
  toggleFavoriteInProfile,
  type UserProfile,
  type UserSettings,
} from './utils/userProfile';
import { uiSound } from './utils/uiSound';
import { LabBackdrop } from './components/LabBackdrop';
import { EntranceGate } from './components/EntranceGate';
import { MuseumHeader } from './components/MuseumHeader';
import { ExhibitionHub } from './components/ExhibitionHub';
import { ExperienceModal } from './components/ExperienceModal';
import { ExperiencePlayer } from './components/ExperiencePlayer';
import { WelcomeNameModal } from './components/WelcomeNameModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';
import { OrientationWarningModal } from './components/OrientationWarningModal';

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

interface PendingLandscapeLaunch {
  item: ExperienceEntry;
  roomCode: string | null;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function App() {
  const initialDeepLink = parsePortalDeepLink(
    typeof window !== 'undefined' ? window.location.search : '',
    EXPERIENCES
  );

  const counts = useMemo(() => getCatalogCounts(EXPERIENCES), []);

  const [profile, setProfile] = useState<UserProfile>(() => loadUserProfile());
  const [stage, setStage] = useState<PortalStage>(initialDeepLink.initialStage);
  const [hubMode, setHubMode] = useState<HubMode>('discover');
  const [filters, setFilters] = useState<Omit<FilterCriteria, 'favoriteIds'>>(
    DEFAULT_FILTER_CRITERIA
  );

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

  const [isDiving, setIsDiving] = useState(false);
  const [showWelcomeNameModal, setShowWelcomeNameModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [pendingLandscapeLaunch, setPendingLandscapeLaunch] =
    useState<PendingLandscapeLaunch | null>(null);

  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [ambientTheme, setAmbientTheme] = useState<{ auraColor: string; accentColor: string }>({
    auraColor: EXPERIENCES[0].auraColor,
    accentColor: EXPERIENCES[0].accentColor,
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const namePromptTimerRef = useRef<number | null>(null);
  const diveTimerRef = useRef<number | null>(null);

  // Clean up any pending transition timers on unmount
  useEffect(() => {
    return () => {
      if (namePromptTimerRef.current !== null) window.clearTimeout(namePromptTimerRef.current);
      if (diveTimerRef.current !== null) window.clearTimeout(diveTimerRef.current);
    };
  }, []);

  // Helper to update UserProfile and persist immediately to localStorage
  const updateProfile = useCallback((updater: (prev: UserProfile) => UserProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveUserProfile(next);
      return next;
    });
  }, []);

  // Keep Web Audio UI sound engine synchronized with user profile settings
  useEffect(() => {
    uiSound.setEnabled(profile.settings.soundEnabled);
  }, [profile.settings.soundEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateCoarse = () => setIsCoarsePointer(coarseMq.matches);
    const updateMotion = () => setPrefersReducedMotion(motionMq.matches);
    updateCoarse();
    updateMotion();
    coarseMq.addEventListener('change', updateCoarse);
    motionMq.addEventListener('change', updateMotion);
    return () => {
      coarseMq.removeEventListener('change', updateCoarse);
      motionMq.removeEventListener('change', updateMotion);
    };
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

  const handleFocusSearch = useCallback(() => {
    setHubMode('library');
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInputRef.current.focus();
        searchInputRef.current.select();
      }
    }, 60);
  }, []);

  const isOverlayOpen = Boolean(
    modalExperience ||
      showWelcomeNameModal ||
      showProfileModal ||
      pendingLandscapeLaunch ||
      isGuideModalOpen
  );

  // Global keyboard shortcuts (`/` or `Cmd+K` / `Ctrl+K`) switch to Library & focus Search
  useEffect(() => {
    if (stage !== 'hub' || showWelcomeNameModal || showProfileModal || pendingLandscapeLaunch) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleFocusSearch();
      } else if (e.key === '/' && !inInput && !modalExperience) {
        e.preventDefault();
        handleFocusSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    stage,
    modalExperience,
    showWelcomeNameModal,
    showProfileModal,
    pendingLandscapeLaunch,
    handleFocusSearch,
  ]);

  const handleEnterUniverse = useCallback(() => {
    if (namePromptTimerRef.current !== null) {
      window.clearTimeout(namePromptTimerRef.current);
      namePromptTimerRef.current = null;
    }
    if (diveTimerRef.current !== null) {
      window.clearTimeout(diveTimerRef.current);
      diveTimerRef.current = null;
    }

    if (!prefersReducedMotion) {
      setIsDiving(true);
      diveTimerRef.current = window.setTimeout(() => setIsDiving(false), 460);
    }

    window.scrollTo({ top: 0 });
    setStage('hub');

    const shouldPrompt = shouldShowWelcomeNamePrompt(
      profile,
      isNamePromptDismissedThisSession()
    );
    if (shouldPrompt) {
      namePromptTimerRef.current = window.setTimeout(() => {
        setShowWelcomeNameModal(true);
      }, prefersReducedMotion ? 120 : 480);
    }
  }, [prefersReducedMotion, profile]);

  const handleToggleSound = useCallback(() => {
    updateProfile((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        soundEnabled: !prev.settings.soundEnabled,
      },
    }));
  }, [updateProfile]);

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      updateProfile((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
        },
      }));
    },
    [updateProfile]
  );

  const handleSaveWelcomeName = useCallback(
    (name: string) => {
      markNamePromptDismissedThisSession();
      updateProfile((prev) => ({
        ...prev,
        playerName: sanitizePlayerName(name),
      }));
      setShowWelcomeNameModal(false);
    },
    [updateProfile]
  );

  const handleDismissWelcomeName = useCallback(
    (dontShowAgain: boolean) => {
      markNamePromptDismissedThisSession();
      if (dontShowAgain) {
        updateProfile((prev) => ({
          ...prev,
          hideNamePromptPermanently: true,
        }));
      }
      setShowWelcomeNameModal(false);
    },
    [updateProfile]
  );

  const handleToggleShowNamePrompt = useCallback(
    (showOnNewSession: boolean) => {
      updateProfile((prev) => ({
        ...prev,
        hideNamePromptPermanently: !showOnNewSession,
      }));
    },
    [updateProfile]
  );

  const handleUpdatePlayerName = useCallback(
    (name: string) => {
      updateProfile((prev) => ({
        ...prev,
        playerName: sanitizePlayerName(name),
      }));
    },
    [updateProfile]
  );

  const handleUpdateAvatarColor = useCallback(
    (avatarColor: string) => {
      updateProfile((prev) => ({
        ...prev,
        avatarColor,
      }));
    },
    [updateProfile]
  );

  const handleClearHistory = useCallback(() => {
    updateProfile((prev) => clearProfileStatsAndHistory(prev));
  }, [updateProfile]);

  const handleResetProfile = useCallback(() => {
    const fresh: UserProfile = createDefaultUserProfile();
    saveUserProfile(fresh);
    setProfile(fresh);
  }, []);

  const handleToggleFavorite = useCallback(
    (id: string) => {
      updateProfile((prev) => toggleFavoriteInProfile(prev, id));
    },
    [updateProfile]
  );

  const handleUpdateFilters = useCallback(
    (patch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => {
      setHubMode('library');
      setFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleToggleVibe = useCallback((vibe: ExperienceVibe) => {
    setHubMode('library');
    setFilters((prev) => {
      const exists = prev.vibes.includes(vibe);
      return {
        ...prev,
        vibes: exists ? prev.vibes.filter((v) => v !== vibe) : [...prev.vibes, vibe],
      };
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER_CRITERIA);
  }, []);

  const handleViewShelfInLibrary = useCallback(
    (filterPatch: Partial<Omit<FilterCriteria, 'favoriteIds'>>) => {
      setFilters({
        ...DEFAULT_FILTER_CRITERIA,
        ...filterPatch,
      });
      setHubMode('library');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleToggleFavoritesView = useCallback(() => {
    if (hubMode === 'library' && filters.favoritesOnly) {
      setFilters((prev) => ({ ...prev, favoritesOnly: false }));
    } else {
      setFilters({
        ...DEFAULT_FILTER_CRITERIA,
        favoritesOnly: true,
      });
      setHubMode('library');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [hubMode, filters.favoritesOnly]);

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

  const handleReturnToGate = useCallback(() => {
    if (namePromptTimerRef.current !== null) {
      window.clearTimeout(namePromptTimerRef.current);
      namePromptTimerRef.current = null;
    }
    handleCloseModal();
    setShowWelcomeNameModal(false);
    setShowProfileModal(false);
    setPendingLandscapeLaunch(null);
    setStage('welcome');
  }, [handleCloseModal]);

  const commitLaunchExperience = useCallback(
    (item: ExperienceEntry, roomCode: string | null) => {
      const effectiveRoom = item.supportsMultiplayer ? roomCode : null;
      updateProfile((prev) => ({
        ...prev,
        recentlyPlayed: [item.id, ...prev.recentlyPlayed.filter((x) => x !== item.id)].slice(0, 20),
      }));
      setModalExperience(null);
      setPendingLandscapeLaunch(null);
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
        window.history.pushState({ aruverseStage: 'in-game', gameId: item.id }, '', url.toString());
      } catch {
        // Ignore history errors in sandboxed iframes
      }
    },
    [updateProfile]
  );

  const handleLaunchExperience = useCallback(
    (item: ExperienceEntry, roomCode: string | null) => {
      const needsWarning =
        typeof window !== 'undefined' &&
        shouldShowLandscapeWarning(
          item,
          profile.settings,
          window.innerWidth,
          window.innerHeight,
          isCoarsePointer
        );

      if (needsWarning) {
        setModalExperience(null);
        setPendingLandscapeLaunch({ item, roomCode });
        return;
      }

      commitLaunchExperience(item, roomCode);
    },
    [profile.settings, isCoarsePointer, commitLaunchExperience]
  );

  const handleSessionComplete = useCallback(
    (gameId: string, durationSeconds: number, startedAtIso: string) => {
      updateProfile((prev) =>
        recordSessionInProfile(prev, gameId, durationSeconds, startedAtIso)
      );
    },
    [updateProfile]
  );

  const handleExitExperience = useCallback(() => {
    setActiveExperience(null);
    setActiveRoomCode(null);
    setIsDirectInvite(false);
    setStage('hub');
    clearPortalQueryParams();
  }, []);

  // Support browser / mobile hardware Back button while playing an experience
  useEffect(() => {
    if (stage !== 'in-game') return;
    const handlePopState = () => {
      setActiveExperience(null);
      setActiveRoomCode(null);
      setIsDirectInvite(false);
      setStage('hub');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [stage]);

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#07070a] text-zinc-100 overflow-x-clip">
      {/* Architectural Obsidian Lab Backdrop with Dynamic Adaptive Aura */}
      {stage !== 'in-game' && (
        <LabBackdrop
          mouseOffset={mouseOffset}
          activeAuraColor={ambientTheme.auraColor}
          activeAccentColor={ambientTheme.accentColor}
          isCoarsePointer={isCoarsePointer}
          isDiving={isDiving}
        />
      )}

      {/* Seamless Overlapping Cross-Transition: Zero Layout Jump, Zero Blank Gap */}
      <AnimatePresence initial={false}>
        {stage === 'welcome' && (
          <motion.div
            key="aruverse-gate"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, scale: 1, pointerEvents: 'auto' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, pointerEvents: 'none' }
                : { opacity: 0, y: -20, scale: 1.025, pointerEvents: 'none' }
            }
            transition={{
              duration: prefersReducedMotion ? 0.16 : 0.36,
              ease: EDITORIAL_EASE,
            }}
            className="fixed inset-0 z-30 overflow-y-auto"
          >
            <EntranceGate
              onEnter={handleEnterUniverse}
              soundEnabled={profile.settings.soundEnabled}
              onToggleSound={handleToggleSound}
              isDiving={isDiving}
            />
          </motion.div>
        )}

        {stage === 'hub' && (
          <motion.div
            key="aruverse-hub"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: prefersReducedMotion ? 0.16 : 0.42,
                delay: prefersReducedMotion ? 0 : 0.08,
                ease: EDITORIAL_EASE,
              },
            }}
            exit={{
              opacity: 0,
              y: prefersReducedMotion ? 0 : 10,
              transition: {
                duration: prefersReducedMotion ? 0.14 : 0.24,
                delay: 0,
                ease: EDITORIAL_EASE,
              },
            }}
            className="relative z-10 min-h-[100dvh] w-full"
          >
            <MuseumHeader
              hubMode={hubMode}
              totalPlayableCount={counts.all}
              favoriteCount={profile.favorites.length}
              favoritesActive={hubMode === 'library' && filters.favoritesOnly}
              playerName={profile.playerName}
              avatarColor={profile.avatarColor}
              onChangeMode={(mode) => {
                setHubMode(mode);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onToggleFavoritesView={handleToggleFavoritesView}
              onReturnToGate={handleReturnToGate}
              onFocusSearch={handleFocusSearch}
              onOpenProfile={() => setShowProfileModal(true)}
              onGuideOpenChange={setIsGuideModalOpen}
              soundEnabled={profile.settings.soundEnabled}
              onToggleSound={handleToggleSound}
            />

            <ExhibitionHub
              hubMode={hubMode}
              filters={filters}
              favoriteIds={profile.favorites}
              recentIds={profile.recentlyPlayed}
              spotlightAutoRotate={profile.settings.spotlightAutoRotate}
              thumbnailSlideshow={profile.settings.thumbnailSlideshow}
              isOverlayOpen={isOverlayOpen}
              onChangeMode={setHubMode}
              onUpdateFilters={handleUpdateFilters}
              onToggleVibe={handleToggleVibe}
              onResetFilters={handleResetFilters}
              onViewShelfInLibrary={handleViewShelfInLibrary}
              onToggleFavorite={handleToggleFavorite}
              onSelectExperience={handleSelectExperience}
              onActiveExperienceChange={handleActiveExperienceChange}
              searchInputRef={searchInputRef}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session-Aware Default Player Name Prompt */}
      <WelcomeNameModal
        open={stage === 'hub' && showWelcomeNameModal}
        avatarColor={profile.avatarColor}
        onSaveName={handleSaveWelcomeName}
        onDismiss={handleDismissWelcomeName}
      />

      {/* Unified Local Profile & Settings Modal / Sheet */}
      <ProfileSettingsModal
        open={stage === 'hub' && showProfileModal}
        profile={profile}
        onClose={() => setShowProfileModal(false)}
        onUpdatePlayerName={handleUpdatePlayerName}
        onUpdateAvatarColor={handleUpdateAvatarColor}
        onUpdateSettings={handleUpdateSettings}
        onToggleShowNamePrompt={handleToggleShowNamePrompt}
        onClearHistory={handleClearHistory}
        onResetProfile={handleResetProfile}
        onSelectExperience={(item) => {
          setShowProfileModal(false);
          handleSelectExperience(item);
        }}
        onQuickLaunch={(item) => {
          setShowProfileModal(false);
          handleLaunchExperience(item, null);
        }}
      />

      {/* Exhibit Inspector & Launch Modal (Centered on Desktop, Bottom Sheet on Mobile) */}
      <ExperienceModal
        experience={modalExperience}
        isFavorite={modalExperience ? profile.favorites.includes(modalExperience.id) : false}
        initialRoomCode={activeRoomCode}
        isDirectRoomInvite={isDirectInvite}
        enableSlideshow={profile.settings.thumbnailSlideshow}
        onToggleFavorite={handleToggleFavorite}
        onClose={handleCloseModal}
        onLaunch={handleLaunchExperience}
      />

      {/* Mobile Landscape Orientation Warning & Visual Rotation Guide */}
      <OrientationWarningModal
        experience={pendingLandscapeLaunch?.item ?? null}
        onContinue={() => {
          if (pendingLandscapeLaunch) {
            commitLaunchExperience(pendingLandscapeLaunch.item, pendingLandscapeLaunch.roomCode);
          }
        }}
        onCancel={() => setPendingLandscapeLaunch(null)}
      />

      {/* Full-Viewport Experience Player */}
      <AnimatePresence>
        {stage === 'in-game' && activeExperience && (
          <ExperiencePlayer
            key={`${activeExperience.id}-${activeRoomCode ?? 'solo'}`}
            experience={activeExperience}
            roomCode={activeRoomCode}
            playerName={profile.playerName}
            onSessionComplete={handleSessionComplete}
            onExit={handleExitExperience}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
