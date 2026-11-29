import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  BarChart3,
  History,
  Settings,
  Play,
  Check,
  Clock,
  Compass,
  Bookmark,
  Trophy,
  Trash2,
  RotateCcw,
  Volume2,
  RefreshCw,
  Images,
  Smartphone,
} from 'lucide-react';
import { EXPERIENCES, type ExperienceEntry } from '../data/experiences';
import {
  AVATAR_COLORS,
  formatDuration,
  formatRelativeTime,
  getMostPlayed,
  getTotalPlaySeconds,
  getTotalPlays,
  getWorldsExploredCount,
  sanitizePlayerName,
  type UserProfile,
  type UserSettings,
} from '../utils/userProfile';
import { uiSound } from '../utils/uiSound';

type ProfileTab = 'overview' | 'history' | 'settings';

interface ProfileSettingsModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onUpdatePlayerName: (name: string) => void;
  onUpdateAvatarColor: (color: string) => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onToggleShowNamePrompt: (showOnNewSession: boolean) => void;
  onClearHistory: () => void;
  onResetProfile: () => void;
  onSelectExperience: (item: ExperienceEntry) => void;
  onQuickLaunch: (item: ExperienceEntry) => void;
}

/**
 * Unified local Profile & Settings modal (desktop) / full-height bottom sheet (mobile).
 * Features 3 focused tabs: Overview & Stats, History, and Settings (with safe inline danger zone).
 */
export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  open,
  profile,
  onClose,
  onUpdatePlayerName,
  onUpdateAvatarColor,
  onUpdateSettings,
  onToggleShowNamePrompt,
  onClearHistory,
  onResetProfile,
  onSelectExperience,
  onQuickLaunch,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [nameDraft, setNameDraft] = useState(profile.playerName);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmResetProfile, setConfirmResetProfile] = useState(false);

  const playableItems = useMemo(
    () => EXPERIENCES.filter((e) => e.status === 'playable'),
    []
  );
  const playableById = useMemo(
    () => new Map(playableItems.map((e) => [e.id, e])),
    [playableItems]
  );

  useEffect(() => {
    if (!open) return;
    setNameDraft(profile.playerName);
    setSavedFeedback(false);
    setConfirmClearHistory(false);
    setConfirmResetProfile(false);
  }, [open, profile.playerName]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const totalPlays = useMemo(() => getTotalPlays(profile.playStats), [profile.playStats]);
  const totalSeconds = useMemo(() => getTotalPlaySeconds(profile.playStats), [profile.playStats]);
  const worldsExplored = useMemo(
    () =>
      getWorldsExploredCount(
        profile.playStats,
        playableItems.map((i) => i.id)
      ),
    [profile.playStats, playableItems]
  );
  const mostPlayed = useMemo(
    () => getMostPlayed(profile.playStats, EXPERIENCES, 6),
    [profile.playStats]
  );
  const recentEntries = useMemo(
    () =>
      profile.recentlyPlayed
        .map((id) => playableById.get(id))
        .filter((item): item is ExperienceEntry => Boolean(item))
        .slice(0, 6),
    [profile.recentlyPlayed, playableById]
  );

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    uiSound.playClick();
    const cleaned = sanitizePlayerName(nameDraft);
    setNameDraft(cleaned);
    onUpdatePlayerName(cleaned);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const settingRows: Array<{
    key: keyof UserSettings;
    label: string;
    description: string;
    icon: React.ReactNode;
    checked: boolean;
  }> = [
    {
      key: 'soundEnabled',
      label: 'UI Sound Effects',
      description: 'Subtle tactile hover ticks, panel swooshes, and launch chimes.',
      icon: <Volume2 className="w-4 h-4 text-zinc-300" />,
      checked: profile.settings.soundEnabled,
    },
    {
      key: 'spotlightAutoRotate',
      label: 'Spotlight Auto-Rotate',
      description: 'Automatically advances the Discover hero spotlight every 6 seconds.',
      icon: <RefreshCw className="w-4 h-4 text-zinc-300" />,
      checked: profile.settings.spotlightAutoRotate,
    },
    {
      key: 'thumbnailSlideshow',
      label: 'Animated 3-Photo Card Thumbnails',
      description: 'Smoothly crossfades multiple gameplay snapshots across exhibit cards.',
      icon: <Images className="w-4 h-4 text-emerald-300" />,
      checked: profile.settings.thumbnailSlideshow,
    },
    {
      key: 'landscapeWarningEnabled',
      label: 'Mobile Landscape Orientation Warning',
      description: 'Prompts portrait mobile users before launching widescreen landscape worlds.',
      icon: <Smartphone className="w-4 h-4 text-amber-300" />,
      checked: profile.settings.landscapeWarningEnabled,
    },
  ];

  const tabs: Array<{ id: ProfileTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview & Stats', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'history', label: 'History', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/82 sm:p-5"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-settings-title"
            data-testid="profile-settings-modal"
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[86dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0e0e13] border-t sm:border border-white/[0.12] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.88)]"
          >
            {/* Mobile Drag Handle */}
            <div
              className="sm:hidden shrink-0 pt-2.5 pb-1 flex justify-center bg-[#0a0a0f]"
              aria-hidden="true"
            >
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            <div className="shrink-0 px-5 sm:px-6 pt-4 pb-3.5 bg-[#0a0a0f] border-b border-white/[0.08]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl border border-white/[0.14] flex items-center justify-center shrink-0 font-display font-bold text-base text-zinc-950"
                    style={{ backgroundColor: profile.avatarColor }}
                  >
                    {profile.playerName ? (
                      profile.playerName.charAt(0).toUpperCase()
                    ) : (
                      <User className="w-5 h-5 text-zinc-950" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
                      Local Profile &amp; Preferences
                    </p>
                    <h2
                      id="profile-settings-title"
                      className="font-display text-lg sm:text-xl font-bold text-white truncate"
                    >
                      {profile.playerName || 'Guest Explorer'}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    onClose();
                  }}
                  aria-label="Close Profile and Settings"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 3-Tab Segmented Switch */}
              <div
                role="tablist"
                aria-label="Profile sections"
                className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#15151c] border border-white/[0.08]"
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        uiSound.playClick();
                        setActiveTab(tab.id);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-zinc-100 text-zinc-950 font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {tab.icon}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5"
              style={{
                paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
              }}
            >
              {/* TAB 1: OVERVIEW & STATS */}
              {activeTab === 'overview' && (
                <div className="space-y-6" data-testid="profile-tab-overview">
                  {/* Identity Editor */}
                  <section className="rounded-xl bg-[#15151c]/70 border border-white/[0.08] p-4">
                    <form onSubmit={handleSaveName}>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <label
                          htmlFor="profile-player-name-input"
                          className="text-xs font-semibold text-zinc-100"
                        >
                          Default Player Name
                        </label>
                        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                          {nameDraft.length}/20
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id="profile-player-name-input"
                          type="text"
                          maxLength={20}
                          value={nameDraft}
                          onChange={(e) => setNameDraft(e.target.value)}
                          placeholder="Enter display name..."
                          className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-[#07070a] border border-white/[0.1] focus:border-white/35 focus:outline-none px-3.5 py-2 text-sm text-white placeholder:text-zinc-600"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-display font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {savedFeedback ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-700" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <span>Save</span>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] text-zinc-400">
                        Automatically forwarded to launched worlds as your default name.
                      </p>
                    </form>

                    {/* Avatar Accent Picker */}
                    <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-medium text-zinc-300">Avatar Color</span>
                      <div className="flex items-center gap-2">
                        {AVATAR_COLORS.map((swatch) => {
                          const selected = profile.avatarColor === swatch.value;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              onClick={() => {
                                uiSound.playClick();
                                onUpdateAvatarColor(swatch.value);
                              }}
                              aria-label={`Select ${swatch.label} avatar color`}
                              aria-pressed={selected}
                              className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                                selected
                                  ? 'ring-2 ring-white ring-offset-2 ring-offset-[#15151c] scale-105'
                                  : 'opacity-75 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: swatch.value }}
                            >
                              {selected && <Check className="w-3.5 h-3.5 text-zinc-950" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  {/* 4 Summary Stat Cards */}
                  <section aria-label="Play statistics">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <Play className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">Total Plays</span>
                        </div>
                        <p
                          data-testid="stat-total-plays"
                          className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums"
                        >
                          {totalPlays}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">Time Played</span>
                        </div>
                        <p
                          data-testid="stat-total-time"
                          className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums"
                        >
                          {formatDuration(totalSeconds)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">Explored</span>
                        </div>
                        <p
                          data-testid="stat-worlds-explored"
                          className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums"
                        >
                          {worldsExplored}
                          <span className="text-sm font-mono font-normal text-zinc-500">
                            /{playableItems.length}
                          </span>
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#15151c]/75 border border-white/[0.08] p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <Bookmark className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                          <span className="truncate">Favorites</span>
                        </div>
                        <p
                          data-testid="stat-favorites"
                          className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums"
                        >
                          {profile.favorites.length}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Most Played Ranked List */}
                  <section aria-label="Most played worlds">
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <span>Most Played</span>
                      </h3>
                      <span className="font-mono text-[11px] text-zinc-500">
                        Stored locally in your browser
                      </span>
                    </div>

                    {mostPlayed.length > 0 ? (
                      <div className="space-y-2">
                        {mostPlayed.map(({ item, stat }, index) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              uiSound.playClick();
                              onClose();
                              onSelectExperience(item);
                            }}
                            className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#15151c]/70 hover:bg-[#1b1b24] border border-white/[0.07] hover:border-white/[0.16] text-left transition-all cursor-pointer"
                          >
                            <span className="w-6 text-center font-mono text-xs font-bold text-zinc-500 tabular-nums shrink-0">
                              #{index + 1}
                            </span>
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="w-14 h-9 rounded-lg object-cover border border-white/[0.08] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-zinc-400 truncate">
                                {item.genre}
                              </p>
                            </div>
                            <div className="text-right font-mono text-[11px] shrink-0 tabular-nums">
                              <p className="text-zinc-200 font-semibold">
                                {stat.plays} {stat.plays === 1 ? 'play' : 'plays'}
                              </p>
                              <p className="text-zinc-500">{formatDuration(stat.totalSeconds)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#15151c]/45 border border-white/[0.06] p-5 text-center">
                        <p className="text-xs text-zinc-400">
                          Launch any world in ARUVERSE to start tracking your top played experiences.
                        </p>
                      </div>
                    )}
                  </section>

                  {/* Recently Played List */}
                  {recentEntries.length > 0 && (
                    <section aria-label="Recently played worlds">
                      <h3 className="font-display text-sm font-bold text-white mb-2.5">
                        Recently Played
                      </h3>
                      <div className="space-y-2">
                        {recentEntries.map((item) => {
                          const stat = profile.playStats[item.id];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                uiSound.playClick();
                                onClose();
                                onSelectExperience(item);
                              }}
                              className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#15151c]/55 hover:bg-[#1b1b24] border border-white/[0.07] text-left transition-all cursor-pointer"
                            >
                              <img
                                src={item.coverImage}
                                alt={item.title}
                                className="w-14 h-9 rounded-lg object-cover border border-white/[0.08] shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-white truncate">
                                  {item.title}
                                </p>
                                <p className="text-[11px] text-zinc-400 truncate">
                                  {stat
                                    ? `Best session: ${formatDuration(stat.bestSessionSeconds)}`
                                    : item.modeBadge}
                                </p>
                              </div>
                              <span className="font-mono text-[11px] text-zinc-500 shrink-0">
                                {stat ? formatRelativeTime(stat.lastPlayedAt) : 'Recent'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {/* TAB 2: PLAY HISTORY LOG */}
              {activeTab === 'history' && (
                <div className="space-y-3" data-testid="profile-tab-history">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-white">
                      Session Log
                    </h3>
                    <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                      {profile.playHistory.length} recorded
                    </span>
                  </div>

                  {profile.playHistory.length > 0 ? (
                    <div className="space-y-2">
                      {profile.playHistory.map((entry) => {
                        const item = playableById.get(entry.gameId);
                        if (!item) return null;
                        const dateLabel = new Date(entry.startedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        });
                        return (
                          <div
                            key={entry.id}
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-[#15151c]/70 border border-white/[0.07]"
                          >
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="w-14 h-9 rounded-lg object-cover border border-white/[0.08] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] font-mono text-zinc-400 truncate">
                                {dateLabel} · {formatDuration(entry.durationSeconds)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                uiSound.playLaunch();
                                onClose();
                                onQuickLaunch(item);
                              }}
                              aria-label={`Relaunch ${item.title}`}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-display font-bold text-xs transition-colors cursor-pointer shrink-0"
                            >
                              <Play className="w-3 h-3 fill-zinc-950" />
                              <span>Play</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#15151c]/50 border border-white/[0.07] p-8 text-center">
                      <History className="w-7 h-7 text-zinc-600 mx-auto" />
                      <p className="mt-3 font-display text-sm font-bold text-white">
                        No sessions logged yet
                      </p>
                      <p className="mt-1 text-xs text-zinc-400 max-w-xs mx-auto">
                        Every time you play a world and return to the hub, your session time and
                        timestamp are saved here automatically.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SETTINGS & DANGER ZONE */}
              {activeTab === 'settings' && (
                <div className="space-y-6" data-testid="profile-tab-settings">
                  <div className="space-y-2.5">
                    {settingRows.map((row) => (
                      <div
                        key={row.key}
                        className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#15151c]/70 border border-white/[0.08]"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="mt-0.5 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] shrink-0">
                            {row.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white">{row.label}</p>
                            <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                              {row.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={row.checked}
                          aria-label={row.label}
                          onClick={() => {
                            const next = !row.checked;
                            onUpdateSettings({ [row.key]: next });
                            if (row.key !== 'soundEnabled' || next) {
                              window.setTimeout(() => uiSound.playClick(), 20);
                            }
                          }}
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                            row.checked
                              ? 'bg-zinc-100 border-white'
                              : 'bg-[#07070a] border-white/[0.18]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full transition-transform duration-200 ${
                              row.checked
                                ? 'translate-x-[22px] bg-zinc-950'
                                : 'translate-x-[3px] bg-zinc-400'
                            }`}
                          />
                        </button>
                      </div>
                    ))}

                    {/* Session Player-Name Prompt Toggle */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#15151c]/70 border border-white/[0.08]">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-0.5 p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] shrink-0">
                          <User className="w-4 h-4 text-zinc-300" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            Show name prompt on new sessions when unnamed
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                            Offers to set a default player name once per browser session if none is
                            saved yet.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={!profile.hideNamePromptPermanently}
                        aria-label="Show name prompt on new sessions when unnamed"
                        onClick={() => {
                          uiSound.playClick();
                          onToggleShowNamePrompt(profile.hideNamePromptPermanently);
                        }}
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                          !profile.hideNamePromptPermanently
                            ? 'bg-zinc-100 border-white'
                            : 'bg-[#07070a] border-white/[0.18]'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 rounded-full transition-transform duration-200 ${
                            !profile.hideNamePromptPermanently
                              ? 'translate-x-[22px] bg-zinc-950'
                              : 'translate-x-[3px] bg-zinc-400'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Safe Inline-Confirmed Danger Zone */}
                  <section
                    aria-label="Data management"
                    className="rounded-xl bg-rose-500/[0.05] border border-rose-500/20 p-4 space-y-3"
                  >
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-rose-300">
                        Local Data Management
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        All profile stats and preferences stay strictly in your browser storage.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {!confirmClearHistory ? (
                        <button
                          type="button"
                          onClick={() => {
                            uiSound.playClick();
                            setConfirmClearHistory(true);
                            setConfirmResetProfile(false);
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-[#15151c] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                          <span>Clear Play History &amp; Stats</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              uiSound.playClick();
                              onClearHistory();
                              setConfirmClearHistory(false);
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-zinc-950 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Confirm Clear History
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearHistory(false)}
                            className="min-h-[40px] px-3 rounded-xl bg-[#15151c] text-xs text-zinc-300 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      {!confirmResetProfile ? (
                        <button
                          type="button"
                          onClick={() => {
                            uiSound.playClick();
                            setConfirmResetProfile(true);
                            setConfirmClearHistory(false);
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-400/25 text-xs font-medium text-rose-200 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Profile</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              uiSound.playClick();
                              onResetProfile();
                              setConfirmResetProfile(false);
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-zinc-950 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Confirm Full Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResetProfile(false)}
                            className="min-h-[40px] px-3 rounded-xl bg-[#15151c] text-xs text-zinc-300 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
