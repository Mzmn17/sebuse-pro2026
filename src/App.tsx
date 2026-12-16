import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  resendVerificationEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebase,
  signUpWithEmail,
  testConnection,
} from './firebase/client';
import {
  EMPTY_PLAYER_PROFILE,
  fetchPlayerProfile,
  resetGameLeaderboard,
  saveAttractMediaConfig,
  saveGameTimerConfig,
  subscribeAttractMediaConfig,
  subscribeGameTimerConfig,
  subscribeMemoryLeaderboard,
  subscribeSpotDiffLeaderboard,
} from './firebase/leaderboardService';
import type {
  AppView,
  AttractMediaConfig,
  ExistingPlayerOption,
  GameKind,
  GameTimerConfig,
  MemoryDifficulty,
  MemoryLeaderboardEntry,
  PlayMode,
  PlayerProfileStats,
  PlayerSessionConfig,
  SpotDiffLeaderboardEntry,
  SpotDiffStageId,
} from './types/game';
import {
  loadCustomAttractVideoBlob,
  loadLocalAttractMediaConfig,
  saveCustomAttractVideoBlob,
} from './utils/mediaStorage';
import {
  getRuneRushDurationSec,
  loadLocalGameTimerConfig,
} from './utils/timerStorage';
import { AttractLoop } from './components/AttractLoop';
import { GameMenu } from './components/GameMenu';
import { PlayerSetupModal } from './components/PlayerSetupModal';
import { MemoryCardGame } from './components/MemoryCardGame';
import { SpotDiffGame } from './components/SpotDiffGame';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { AdminModal, type AdminModalTab } from './components/AdminModal';
import { RulesModal } from './components/RulesModal';
import { AboutModal } from './components/AboutModal';
import { peekNextSpotDiffStage, preloadSpotDiffStage } from './components/SpotDiffScenes';
import { ErrorBoundary } from './components/ErrorBoundary';
import { soundFx } from './utils/sound';
import { useFullscreen } from './hooks/useFullscreen';

const TIMEOUT_STORAGE_KEY = 'lumina_arcade_idle_timeout_v1';

export default function App() {
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [view, setView] = useState<AppView>('ATTRACT');
  const [pendingSetupGame, setPendingSetupGame] = useState<GameKind | null>(null);
  const [leaderboardTab, setLeaderboardTab] = useState<GameKind>('memory');
  const [adminOpen, setAdminOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminModalTab>('media');
  const [selectedSpotDiffStageId, setSelectedSpotDiffStageId] = useState<SpotDiffStageId | null>(
    null,
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [inactivityTimeoutSec, setInactivityTimeoutSec] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(TIMEOUT_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 15 ? saved : 45;
    } catch {
      return 45;
    }
  });

  const [sessionConfig, setSessionConfig] = useState<PlayerSessionConfig>({
    playMode: 'ranked',
    playerName: '',
    memoryDifficulty: 'medium',
  });

  const [mediaConfig, setMediaConfig] = useState<AttractMediaConfig>(() =>
    loadLocalAttractMediaConfig(),
  );
  const [timerConfig, setTimerConfig] = useState<GameTimerConfig>(() =>
    loadLocalGameTimerConfig(),
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);

  const [memoryLeaders, setMemoryLeaders] = useState<MemoryLeaderboardEntry[]>([]);
  const [spotDiffLeaders, setSpotDiffLeaders] = useState<SpotDiffLeaderboardEntry[]>([]);

  const existingPlayers = useMemo<ExistingPlayerOption[]>(() => {
    const map = new Map<string, ExistingPlayerOption>();

    const upsert = (rawName: string, game: GameKind, score: number) => {
      const cleaned = rawName.trim().replace(/\s+/g, ' ');
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (key === 'pemain santai') return;

      const existing = map.get(key);
      if (existing) {
        existing.gamesCount += 1;
        if (game === 'memory') {
          existing.bestMemoryScore = Math.max(existing.bestMemoryScore, score);
        } else {
          existing.bestSpotDiffScore = Math.max(existing.bestSpotDiffScore, score);
        }
      } else {
        map.set(key, {
          name: cleaned,
          bestMemoryScore: game === 'memory' ? score : 0,
          bestSpotDiffScore: game === 'spot_diff' ? score : 0,
          gamesCount: 1,
        });
      }
    };

    for (const entry of memoryLeaders) {
      upsert(entry.playerName, 'memory', entry.score);
    }
    for (const entry of spotDiffLeaders) {
      upsert(entry.playerName, 'spot_diff', entry.score);
    }

    return Array.from(map.values()).sort((a, b) => {
      const bestA = Math.max(a.bestMemoryScore, a.bestSpotDiffScore);
      const bestB = Math.max(b.bestMemoryScore, b.bestSpotDiffScore);
      if (bestB !== bestA) return bestB - bestA;
      return a.name.localeCompare(b.name, 'id-ID');
    });
  }, [memoryLeaders, spotDiffLeaders]);
  const [profileStats, setProfileStats] = useState<PlayerProfileStats>(EMPTY_PLAYER_PROFILE);
  const [muted, setMuted] = useState(false);
  const [idleRemainingWarning, setIdleRemainingWarning] = useState<number | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const customVideoUrlRef = useRef<string | null>(null);

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    setIdleRemainingWarning(null);
  }, []);

  const openAdminModal = useCallback(
    (tab: AdminModalTab = 'media') => {
      markActivity();
      setAdminInitialTab(tab);
      setAdminOpen(true);
    },
    [markActivity],
  );

  // Load persisted custom video blob from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    void loadCustomAttractVideoBlob().then((blob) => {
      if (cancelled || !blob) return;
      const url = URL.createObjectURL(blob);
      customVideoUrlRef.current = url;
      setCustomVideoUrl(url);
    });
    return () => {
      cancelled = true;
      if (customVideoUrlRef.current) {
        URL.revokeObjectURL(customVideoUrlRef.current);
        customVideoUrlRef.current = null;
      }
    };
  }, []);

  // Startup connection validation & Auth state subscription
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Real-time Firestore leaderboard & attract media subscriptions
  useEffect(() => {
    const unsubMem = subscribeMemoryLeaderboard(
      user,
      authReady,
      (entries) => setMemoryLeaders(entries),
      (err) => console.error('Memory leaderboard error:', err),
    );
    const unsubSpot = subscribeSpotDiffLeaderboard(
      user,
      authReady,
      (entries) => setSpotDiffLeaders(entries),
      (err) => console.error('SpotDiff leaderboard error:', err),
    );
    const unsubMedia = subscribeAttractMediaConfig(
      user,
      authReady,
      (cfg) => {
        setMediaConfig((prev) => {
          if (prev.presetId === 'custom_video' && !user) return prev;
          return cfg;
        });
      },
      (err) => console.error('Attract media config error:', err),
    );
    const unsubTimers = subscribeGameTimerConfig(user, authReady, (cfg) => {
      setTimerConfig(cfg);
    });
    return () => {
      unsubMem();
      unsubSpot();
      unsubMedia();
      unsubTimers();
    };
  }, [authReady, user]);

  // Refresh personal best stats whenever user or view changes
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    void fetchPlayerProfile(user)
      .then((stats) => {
        if (!cancelled) setProfileStats(stats);
      })
      .catch((err) => console.error('Profile fetch error:', err));
    return () => {
      cancelled = true;
    };
  }, [authReady, user, view, adminOpen]);

  // Preload the next queued Odin's Eye image pair while user is in Menu/Setup
  useEffect(() => {
    if (view !== 'MENU') return;
    const timer = window.setTimeout(() => {
      void preloadSpotDiffStage(peekNextSpotDiffStage());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [view]);

  // Global inactivity detector -> automatically returns to Attract Loop
  useEffect(() => {
    if (view === 'ATTRACT') {
      setIdleRemainingWarning(null);
      return;
    }

    lastActivityRef.current = Date.now();

    const handleInteraction = () => {
      lastActivityRef.current = Date.now();
      setIdleRemainingWarning(null);
    };

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'pointermove',
      'keydown',
      'touchstart',
      'wheel',
      'scroll',
    ];
    for (const ev of events) {
      window.addEventListener(ev, handleInteraction, { passive: true });
    }

    const interval = window.setInterval(() => {
      const idleSec = (Date.now() - lastActivityRef.current) / 1000;
      const remaining = Math.ceil(inactivityTimeoutSec - idleSec);
      if (remaining <= 0) {
        setPendingSetupGame(null);
        setSelectedSpotDiffStageId(null);
        setAdminOpen(false);
        setRulesOpen(false);
        setAboutOpen(false);
        setIdleRemainingWarning(null);
        setView('ATTRACT');
      } else if (remaining <= 5) {
        setIdleRemainingWarning(remaining);
      } else {
        setIdleRemainingWarning(null);
      }
    }, 500);

    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, handleInteraction);
      }
      window.clearInterval(interval);
    };
  }, [inactivityTimeoutSec, view]);

  const handleChangeTimeout = (sec: number) => {
    markActivity();
    setInactivityTimeoutSec(sec);
    try {
      localStorage.setItem(TIMEOUT_STORAGE_KEY, String(sec));
    } catch {
      // Ignore storage error
    }
  };

  const handleToggleMute = () => {
    markActivity();
    const next = !muted;
    soundFx.muted = next;
    setMuted(next);
  };

  const handleStartGame = (config: PlayerSessionConfig) => {
    markActivity();
    setSessionConfig(config);
    setSelectedSpotDiffStageId(null);
    const targetGame = pendingSetupGame;
    setPendingSetupGame(null);
    if (targetGame === 'memory') {
      setView('MEMORY');
    } else if (targetGame === 'spot_diff') {
      setView('SPOT_DIFF');
    }
  };

  const handleAdminPlaySpotDiffStage = (
    stageId: SpotDiffStageId,
    playMode: PlayMode,
    playerName: string,
  ) => {
    markActivity();
    setSessionConfig((prev) => ({
      ...prev,
      playMode,
      playerName: playMode === 'ranked' ? playerName : '',
    }));
    setSelectedSpotDiffStageId(stageId);
    setPendingSetupGame(null);
    setRulesOpen(false);
    setAboutOpen(false);
    setAdminOpen(false);
    setView('SPOT_DIFF');
  };

  const handleAdminPlayMemoryGame = (
    difficulty: MemoryDifficulty,
    playMode: PlayMode,
    playerName: string,
  ) => {
    markActivity();
    setSessionConfig({
      playMode,
      playerName: playMode === 'ranked' ? playerName : '',
      memoryDifficulty: difficulty,
    });
    setSelectedSpotDiffStageId(null);
    setPendingSetupGame(null);
    setRulesOpen(false);
    setAboutOpen(false);
    setAdminOpen(false);
    setView('MEMORY');
  };

  const handleResetLeaderboard = async (game: GameKind) => {
    markActivity();
    return resetGameLeaderboard(game, user);
  };

  const handleSaveMediaConfig = async (next: AttractMediaConfig) => {
    markActivity();
    setMediaConfig(next);
    return saveAttractMediaConfig(next, user);
  };

  const handleSaveTimerConfig = async (next: GameTimerConfig) => {
    markActivity();
    setTimerConfig(next);
    return saveGameTimerConfig(next, user);
  };

  const handleUploadCustomVideo = async (file: File) => {
    markActivity();
    await saveCustomAttractVideoBlob(file);
    if (customVideoUrlRef.current) {
      URL.revokeObjectURL(customVideoUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    customVideoUrlRef.current = nextUrl;
    setCustomVideoUrl(nextUrl);

    const nextConfig: AttractMediaConfig = {
      mediaType: 'video',
      presetId: 'custom_video',
      customImageDataUrl: '',
      customVideoName: file.name.slice(0, 60),
      updatedAtMs: Date.now(),
    };
    setMediaConfig(nextConfig);
    await saveAttractMediaConfig(nextConfig, user);
  };

  return (
    <ErrorBoundary onReset={() => setView('MENU')}>
      <div className="relative min-h-dvh">
        {view === 'ATTRACT' && (
          <AttractLoop
            onEnterMenu={() => {
              markActivity();
              setView('MENU');
              setRulesOpen(true);
            }}
            mediaConfig={mediaConfig}
            customVideoUrl={customVideoUrl}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        )}

        {view === 'MENU' && (
          <GameMenu
            onSelectGame={(game) => {
              markActivity();
              setRulesOpen(false);
              setAboutOpen(false);
              setPendingSetupGame(game);
            }}
            onOpenLeaderboard={(tab) => {
              markActivity();
              setRulesOpen(false);
              setAboutOpen(false);
              if (tab) setLeaderboardTab(tab);
              setView('LEADERBOARD');
            }}
            onOpenAdmin={() => {
              setRulesOpen(false);
              setAboutOpen(false);
              openAdminModal('media');
            }}
            onOpenAbout={() => {
              markActivity();
              setRulesOpen(false);
              setAboutOpen(true);
            }}
            onReturnToAttract={() => {
              setRulesOpen(false);
              setAboutOpen(false);
              setView('ATTRACT');
            }}
            memoryLeaders={memoryLeaders}
            spotDiffLeaders={spotDiffLeaders}
            timerConfig={timerConfig}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => {
              markActivity();
              void toggleFullscreen();
            }}
          />
        )}

        {view === 'MEMORY' && (
          <MemoryCardGame
            difficulty={sessionConfig.memoryDifficulty}
            timeLimitSec={getRuneRushDurationSec(timerConfig, sessionConfig.memoryDifficulty)}
            playMode={sessionConfig.playMode}
            playerName={sessionConfig.playerName}
            user={user}
            onExitMenu={() => {
              markActivity();
              setView('MENU');
            }}
            onOpenLeaderboard={() => {
              markActivity();
              setLeaderboardTab('memory');
              setView('LEADERBOARD');
            }}
            onUserActivity={markActivity}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => {
              markActivity();
              void toggleFullscreen();
            }}
          />
        )}

        {view === 'SPOT_DIFF' && (
          <SpotDiffGame
            timeLimitSec={timerConfig.odinsEyeSec}
            playMode={sessionConfig.playMode}
            playerName={sessionConfig.playerName}
            user={user}
            initialStageId={selectedSpotDiffStageId}
            onExitMenu={() => {
              markActivity();
              setSelectedSpotDiffStageId(null);
              setView('MENU');
            }}
            onOpenLeaderboard={() => {
              markActivity();
              setSelectedSpotDiffStageId(null);
              setLeaderboardTab('spot_diff');
              setView('LEADERBOARD');
            }}
            onUserActivity={markActivity}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => {
              markActivity();
              void toggleFullscreen();
            }}
          />
        )}

        {view === 'LEADERBOARD' && (
          <LeaderboardPanel
            activeTab={leaderboardTab}
            onChangeTab={(tab) => {
              markActivity();
              setLeaderboardTab(tab);
            }}
            memoryLeaders={memoryLeaders}
            spotDiffLeaders={spotDiffLeaders}
            user={user}
            onBackMenu={() => {
              markActivity();
              setView('MENU');
            }}
            onResetLeaderboard={handleResetLeaderboard}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => {
              markActivity();
              void toggleFullscreen();
            }}
          />
        )}

        {/* Rules Explanation Modal (Shown after leaving Attract Loop) */}
        {rulesOpen && view === 'MENU' && !pendingSetupGame && !adminOpen && !aboutOpen && (
          <RulesModal
            timerConfig={timerConfig}
            onClose={() => {
              markActivity();
              setRulesOpen(false);
            }}
          />
        )}

        {/* Cinematic About & Movie End-Credits Modal */}
        {aboutOpen && view === 'MENU' && !pendingSetupGame && !adminOpen && (
          <AboutModal
            onClose={() => {
              markActivity();
              setAboutOpen(false);
            }}
          />
        )}

        {/* Pre-Game Player Setup Modal */}
        {pendingSetupGame && (
          <PlayerSetupModal
            game={pendingSetupGame}
            initialDifficulty={sessionConfig.memoryDifficulty}
            existingPlayers={existingPlayers}
            timerConfig={timerConfig}
            onCancel={() => {
              markActivity();
              setPendingSetupGame(null);
            }}
            onStart={handleStartGame}
          />
        )}

        {/* Admin Menu Modal (Looping Media, Game Timers, Leaderboard Reset, & Firebase Account Options) */}
        {adminOpen && (
          <AdminModal
            initialTab={adminInitialTab}
            user={user}
            profileStats={profileStats}
            inactivityTimeoutSec={inactivityTimeoutSec}
            memoryCount={memoryLeaders.length}
            spotDiffCount={spotDiffLeaders.length}
            mediaConfig={mediaConfig}
            customVideoUrl={customVideoUrl}
            timerConfig={timerConfig}
            onChangeInactivityTimeout={handleChangeTimeout}
            onSignInGoogle={async () => {
              markActivity();
              await signInWithGoogle();
            }}
            onSignInEmail={async (email, password) => {
              markActivity();
              await signInWithEmail(email, password);
            }}
            onSignUpEmail={async (email, password) => {
              markActivity();
              await signUpWithEmail(email, password);
            }}
            onResendVerification={async () => {
              markActivity();
              await resendVerificationEmail();
            }}
            onSignOut={async () => {
              markActivity();
              await signOutFirebase();
            }}
            onSaveMediaConfig={handleSaveMediaConfig}
            onSaveTimerConfig={handleSaveTimerConfig}
            onUploadCustomVideo={handleUploadCustomVideo}
            onResetLeaderboard={handleResetLeaderboard}
            onPlaySpotDiffStage={handleAdminPlaySpotDiffStage}
            onPlayMemoryGame={handleAdminPlayMemoryGame}
            onPreviewAttractLoop={() => {
              setAdminOpen(false);
              setView('ATTRACT');
            }}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => {
              markActivity();
              void toggleFullscreen();
            }}
            onClose={() => {
              markActivity();
              setAdminOpen(false);
            }}
          />
        )}

        {/* Subtle Final-5s Idle Return Notice */}
        {idleRemainingWarning !== null && view !== 'ATTRACT' && (
          <div className="fixed bottom-4 right-4 z-50 rounded-xl border border-[#ff422c]/50 bg-[#0D4150]/95 px-4 py-2.5 text-xs text-slate-100 shadow-lg backdrop-blur-sm">
            Kembali ke layar video dalam{' '}
            <span className="font-mono-num font-bold text-[#ff422c]">{idleRemainingWarning}</span>{' '}
            detik
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
