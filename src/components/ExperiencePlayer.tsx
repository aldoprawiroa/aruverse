import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Link2,
  Check,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ExperienceEntry } from '../data/experiences';
import {
  buildGameIframeSrc,
  buildInviteUrl,
  copyTextToClipboard,
  isSpaFallbackHtml,
  parsePortalRoomUpdateMessage,
} from '../utils/portalLogic';
import { uiSound } from '../utils/uiSound';

interface ExperiencePlayerProps {
  experience: ExperienceEntry;
  roomCode: string | null;
  playerName: string;
  onSessionComplete: (gameId: string, durationSeconds: number, startedAtIso: string) => void;
  onExit: () => void;
}

interface WebKitDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebKitElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

/**
 * Generates an interactive, on-demand HTML5 canvas fallback preview when a static game/simulation
 * bundle has not yet been dropped into public/games/<id>/index.html.
 * Renders on mount, resize, pointer interaction, and key press (no idle 60Hz loop).
 */
function buildFallbackInteractiveSrcDoc(
  item: ExperienceEntry,
  iframeUrl: string,
  roomCode: string | null,
  playerName: string
): string {
  const safeTitle = item.title.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safePath = item.path.replace(/</g, '&lt;');
  const safeControls = item.controlsSummary.replace(/</g, '&lt;');
  const safeMode = item.modeBadge.replace(/</g, '&lt;');
  const safePlayer = playerName.replace(/</g, '&lt;').replace(/>/g, '&gt;') || 'Guest';
  const mountPath = `public/games/${item.id}/index.html`;
  const roomDisplay = roomCode
    ? `Room ${roomCode} (?room=${roomCode})`
    : item.supportsMultiplayer
    ? 'Solo Mode (no ?room param)'
    : `${safeMode} (Direct Full-Viewport Launch)`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%; overflow: hidden;
    background: #07070a; color: #f4f4f5;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    overscroll-behavior: none;
    touch-action: none;
  }
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
  .hud {
    position: fixed; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; pointer-events: none; padding: 18px;
  }
  .panel {
    max-width: 520px; width: 100%;
    background: rgba(14, 14, 19, 0.9); border: 1px solid rgba(255,255,255,0.12);
    border-radius: 18px; padding: 22px; backdrop-filter: blur(12px);
    box-shadow: 0 24px 64px rgba(0,0,0,0.72);
  }
  .kicker { font-size: 11px; font-family: ui-monospace, SFMono-Regular, monospace; color: ${item.accentColor}; margin-bottom: 6px; letter-spacing: 0.05em; }
  h1 { font-size: 21px; font-weight: 800; color: #fff; margin-bottom: 8px; line-height: 1.2; }
  p { font-size: 13px; color: #a1a1aa; line-height: 1.55; margin-bottom: 12px; }
  .code-box {
    font-family: ui-monospace, SFMono-Regular, monospace; font-size: 11px;
    background: rgba(7,7,10,0.92); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 10px 12px; color: ${item.accentColor}; word-break: break-all;
    line-height: 1.5;
  }
  .meta { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 11.5px; color: #71717a; }
  .telemetry { margin-top: 8px; font-size: 11.5px; font-family: ui-monospace, monospace; color: #e4e4e7; }
</style>
</head>
<body>
<canvas id="preview"></canvas>
<div class="hud">
  <div class="panel">
    <div class="kicker">ARUVERSE DROP-IN MOUNT READY · ${safeMode}</div>
    <h1>${safeTitle}</h1>
    <p>Running full-bleed at <strong>100vw × 100dvh</strong> and targeting <code>${safePath}</code>. Drop your compiled build bundle into Cloudflare Workers static hosting at:</p>
    <div class="code-box">${mountPath}<br/><span style="color:#a1a1aa;">Iframe URL:</span> ${iframeUrl}<br/><span style="color:#a1a1aa;">Player:</span> ${safePlayer}<br/><span style="color:#a1a1aa;">Session:</span> ${roomDisplay}</div>
    <div class="meta">Controls: ${safeControls}</div>
    <div class="telemetry" id="telemetry">Interactive Frame Ready · Tap, drag, or press WASD / Arrows</div>
  </div>
</div>
<script>
  const canvas = document.getElementById('preview');
  const ctx = canvas.getContext('2d');
  const telemetry = document.getElementById('telemetry');
  const accent = ${JSON.stringify(item.accentColor)};
  let px = 0.5, py = 0.5, energy = 0;

  function render() {
    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    ctx.fillStyle = '#07070a';
    ctx.fillRect(0, 0, w, h);

    const cx = w * px;
    const cy = h * py;
    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.52);
    grad.addColorStop(0, accent + '33');
    grad.addColorStop(1, 'rgba(7,7,10,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let r = 80; r < Math.max(w, h) * 0.7; r += 90) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + energy * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  window.addEventListener('resize', render);
  window.addEventListener('pointerdown', (e) => {
    px = e.clientX / Math.max(1, window.innerWidth);
    py = e.clientY / Math.max(1, window.innerHeight);
    energy = (energy + 1) % 8;
    telemetry.textContent = 'Pointer Input Active · (' + Math.round(e.clientX) + ', ' + Math.round(e.clientY) + ')';
    render();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') px = Math.min(0.9, px + 0.05);
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') px = Math.max(0.1, px - 0.05);
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') py = Math.max(0.1, py - 0.05);
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') py = Math.min(0.9, py + 0.05);
    telemetry.textContent = 'Keyboard Input Active · Key: ' + e.key;
    render();
  });
  render();
</script>
</body>
</html>`;
}

/**
 * Full-Viewport Experience Player (100vw x 100dvh, overscroll-none).
 * Auto-collapsing ultra-compact top-center pill respects safe-area-inset-top and stays
 * compact on 360px phones so mobile HUDs and simulation bars are never obstructed.
 * Preserves fetch(path) + isSpaFallbackHtml detection, WebKit fullscreen support, Escape handler,
 * and PORTAL_ROOM_UPDATE postMessage sync without reloading the running iframe.
 */
export const ExperiencePlayer: React.FC<ExperiencePlayerProps> = ({
  experience,
  roomCode,
  playerName,
  onSessionComplete,
  onExit,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isMultiplayer = experience.supportsMultiplayer === true;

  // Track exact session start time and ensure onSessionComplete fires at most once on exit/unmount
  const sessionStartMsRef = useRef<number>(Date.now());
  const sessionStartIsoRef = useRef<string>(new Date().toISOString());
  const sessionCommittedRef = useRef<boolean>(false);
  const onSessionCompleteRef = useRef(onSessionComplete);
  onSessionCompleteRef.current = onSessionComplete;

  // Capture exact launch roomCode and playerName synchronously on mount so iframeSrc is accurate
  // on first render and never reloads mid-session.
  const [mountRoomCode] = useState<string | null>(() => (isMultiplayer ? roomCode : null));
  const [mountPlayerName] = useState<string>(() => playerName);
  const [liveRoomCode, setLiveRoomCode] = useState<string | null>(() =>
    isMultiplayer ? roomCode : null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [supportsFullscreen, setSupportsFullscreen] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isPillCollapsed, setIsPillCollapsed] = useState(false);
  const [buildStatus, setBuildStatus] = useState<'checking' | 'mounted' | 'fallback'>('checking');

  const iframeSrc = useMemo(
    () => buildGameIframeSrc(experience.path, mountRoomCode, mountPlayerName),
    [experience.path, mountRoomCode, mountPlayerName]
  );

  const commitSessionOnce = () => {
    if (sessionCommittedRef.current) return;
    sessionCommittedRef.current = true;
    const elapsedSeconds = Math.floor((Date.now() - sessionStartMsRef.current) / 1000);
    if (elapsedSeconds >= 1) {
      onSessionCompleteRef.current(experience.id, elapsedSeconds, sessionStartIsoRef.current);
    }
  };

  useEffect(() => {
    return () => {
      commitSessionOnce();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experience.id]);

  const handleIframeLoad = () => {
    if (!mountPlayerName) return;
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'ARUVERSE_PLAYER_PROFILE', playerName: mountPlayerName },
        window.location.origin
      );
    } catch {
      // Ignore postMessage restrictions in sandboxed contexts
    }
  };

  // Detect standard & WebKit fullscreen API support gracefully
  useEffect(() => {
    const doc = document as WebKitDocument;
    const el = document.documentElement as WebKitElement;
    const supported = Boolean(
      doc.fullscreenEnabled ||
        doc.webkitFullscreenEnabled ||
        typeof el.requestFullscreen === 'function' ||
        typeof el.webkitRequestFullscreen === 'function'
    );
    setSupportsFullscreen(supported);
  }, []);

  // Auto-collapse top-center pill 3 seconds after load so HUDs & simulation controls stay unobstructed
  useEffect(() => {
    setIsPillCollapsed(false);
    const timer = window.setTimeout(() => {
      setIsPillCollapsed(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [experience.id]);

  // Escape key closes exit confirmation dialog cleanly
  useEffect(() => {
    if (!showExitConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowExitConfirm(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showExitConfirm]);

  // Listen for live room code updates from embedded multiplayer games without reloading iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isMultiplayer) return;
      const updatedRoom = parsePortalRoomUpdateMessage(event.data, experience.id);
      if (updatedRoom !== undefined) {
        setLiveRoomCode(updatedRoom);
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('game', experience.id);
          if (updatedRoom) {
            url.searchParams.set('room', updatedRoom);
          } else {
            url.searchParams.delete('room');
          }
          window.history.replaceState({}, '', url.toString());
        } catch {
          // Ignore history errors in sandboxed iframes
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [experience.id, isMultiplayer]);

  // Check whether ./games/<id>/index.html is mounted or hitting Vite SPA fallback
  useEffect(() => {
    let cancelled = false;
    setBuildStatus('checking');

    fetch(experience.path, { method: 'GET', cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          if (!cancelled) setBuildStatus('fallback');
          return;
        }
        const text = await res.text();
        if (!cancelled) {
          setBuildStatus(isSpaFallbackHtml(text) ? 'fallback' : 'mounted');
        }
      })
      .catch(() => {
        if (!cancelled) setBuildStatus('fallback');
      });

    return () => {
      cancelled = true;
    };
  }, [experience.path]);

  // Track both standard and WebKit fullscreen state changes
  useEffect(() => {
    const doc = document as WebKitDocument;
    const handleFsChange = () => {
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    uiSound.playClick();
    const doc = document as WebKitDocument;
    const el = containerRef.current as WebKitElement | null;
    try {
      const currentFs = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (!currentFs && el) {
        if (typeof el.requestFullscreen === 'function') {
          await el.requestFullscreen();
        } else if (typeof el.webkitRequestFullscreen === 'function') {
          await el.webkitRequestFullscreen();
        }
      } else if (currentFs) {
        if (typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
      }
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  };

  const handleCopyGameLink = async () => {
    uiSound.playClick();
    const url = buildInviteUrl(
      window.location.href,
      experience.id,
      isMultiplayer ? liveRoomCode : null
    );
    const copied = await copyTextToClipboard(url);
    if (copied) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const fallbackDoc = useMemo(
    () => buildFallbackInteractiveSrcDoc(experience, iframeSrc, liveRoomCode, mountPlayerName),
    [experience, iframeSrc, liveRoomCode, mountPlayerName]
  );

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-40 w-[100vw] h-[100dvh] bg-[#07070a] overflow-hidden overscroll-none"
    >
      {/* Full-Viewport Experience Iframe */}
      {buildStatus === 'mounted' ? (
        <iframe
          ref={iframeRef}
          key={experience.id}
          src={iframeSrc}
          title={experience.title}
          onLoad={handleIframeLoad}
          allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
          allowFullScreen
          className="w-full h-full border-0 block bg-[#07070a]"
        />
      ) : buildStatus === 'fallback' ? (
        <iframe
          ref={iframeRef}
          key={`${experience.id}-fallback`}
          srcDoc={fallbackDoc}
          title={`${experience.title} preview`}
          onLoad={handleIframeLoad}
          sandbox="allow-scripts"
          className="w-full h-full border-0 block bg-[#07070a]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-[#07070a]">
          <div className="w-7 h-7 rounded-full border-2 border-white/15 border-t-white animate-spin" />
          <p className="text-xs font-mono text-zinc-400">Loading {experience.shortTitle}...</p>
        </div>
      )}

      {/* Auto-Collapsing Top-Center Floating Control Pill (safe-area aware, compact at 360px) */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-16px)]"
        style={{
          top: 'max(0.5rem, env(safe-area-inset-top))',
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isPillCollapsed ? (
            <motion.button
              key="collapsed-pill"
              data-testid="ingame-pill"
              type="button"
              initial={{ opacity: 0, y: -6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              onClick={() => {
                uiSound.playClick();
                setIsPillCollapsed(false);
              }}
              aria-label="Expand ARUVERSE player menu"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0e0e13]/78 hover:bg-[#15151c]/95 border border-white/[0.14] hover:border-white/25 text-zinc-200 hover:text-white backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.65)] transition-all cursor-pointer whitespace-nowrap"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: experience.accentColor }}
              />
              <span className="text-xs font-semibold">Menu</span>
              {isMultiplayer && liveRoomCode && (
                <span className="font-mono text-[10px] text-amber-300 font-semibold">
                  · {liveRoomCode}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </motion.button>
          ) : (
            <motion.div
              key="expanded-pill"
              data-testid="ingame-pill"
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0e0e13]/92 border border-white/[0.14] backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.78)]"
            >
              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setShowExitConfirm(true);
                }}
                aria-label="Return to ARUVERSE Hub"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-zinc-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Hub</span>
              </button>

              {isMultiplayer && liveRoomCode && (
                <span className="px-2 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[10px] font-mono text-amber-200 whitespace-nowrap shrink-0">
                  {liveRoomCode}
                </span>
              )}

              <button
                type="button"
                onClick={handleCopyGameLink}
                aria-label="Copy link to this experience"
                className="inline-flex items-center gap-1 min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy Link</span>
                    <span className="sm:hidden">Share</span>
                  </>
                )}
              </button>

              {supportsFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  uiSound.playClick();
                  setIsPillCollapsed(true);
                }}
                aria-label="Collapse menu"
                className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Exit Confirmation Dialog */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowExitConfirm(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-player-title"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#0e0e13] border border-white/[0.12] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/12 border border-amber-400/25 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 id="exit-player-title" className="font-display text-lg font-bold text-white">
                    Return to ARUVERSE?
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Your current session in {experience.shortTitle} will close.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    setShowExitConfirm(false);
                  }}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-[#15151c] hover:bg-white/[0.1] border border-white/[0.1] text-sm font-medium text-zinc-200 transition-colors cursor-pointer"
                >
                  Keep Exploring
                </button>
                <button
                  type="button"
                  onClick={() => {
                    uiSound.playClick();
                    commitSessionOnce();
                    setShowExitConfirm(false);
                    onExit();
                  }}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  Exit to Hub
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
