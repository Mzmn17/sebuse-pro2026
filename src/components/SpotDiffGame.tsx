import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeft, CheckCircle2, ClockAlert, Lightbulb, Maximize2, Minimize2, RotateCcw, Timer, Trophy } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PlayMode, SpotDiffStageId } from '../types/game';
import { SPOTDIFF_STAGES, SpotDiffSceneSvg, STAGE_ORDER } from './SpotDiffScenes';
import { submitSpotDiffScore } from '../firebase/leaderboardService';
import { soundFx } from '../utils/sound';
import { clampGameTimerSec } from '../utils/timerStorage';

interface SpotDiffGameProps {
  timeLimitSec: number;
  playMode: PlayMode;
  playerName: string;
  user: User | null;
  onExitMenu: () => void;
  onOpenLeaderboard: () => void;
  onUserActivity: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

interface WrongRipple {
  id: number;
  xPct: number;
  yPct: number;
  panel: 'original' | 'modified';
}

interface StoredStageRotation {
  queue: SpotDiffStageId[];
  lastStageId?: SpotDiffStageId;
}

const DEFAULT_SPOTDIFF_TIME_LIMIT_SEC = 180;
const STAGE_ROTATION_STORAGE_KEY = 'sebuse_odins_eye_stage_rotation_v1';

let memoryRotationFallback: StoredStageRotation = { queue: [] };

function shuffleStageIds(excludeFirst?: SpotDiffStageId): SpotDiffStageId[] {
  const copy = [...STAGE_ORDER];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (excludeFirst && copy.length > 1 && copy[0] === excludeFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    const tmp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = tmp;
  }
  return copy;
}

function pickNextSpotDiffStage(): SpotDiffStageId {
  let state: StoredStageRotation = memoryRotationFallback;
  try {
    const raw = localStorage.getItem(STAGE_ROTATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredStageRotation>;
      if (parsed && Array.isArray(parsed.queue)) {
        const validQueue = parsed.queue.filter((id): id is SpotDiffStageId =>
          STAGE_ORDER.includes(id),
        );
        const validLast =
          parsed.lastStageId && STAGE_ORDER.includes(parsed.lastStageId)
            ? parsed.lastStageId
            : undefined;
        state = { queue: validQueue, lastStageId: validLast };
      }
    }
  } catch {
    // Ignore storage read error
  }

  let queue = [...state.queue];
  if (queue.length === 0) {
    queue = shuffleStageIds(state.lastStageId);
  } else if (queue[0] === state.lastStageId && queue.length > 1) {
    const first = queue[0];
    queue[0] = queue[1];
    queue[1] = first;
  }

  const nextStage = queue[0];
  const nextState: StoredStageRotation = {
    queue: queue.slice(1),
    lastStageId: nextStage,
  };
  memoryRotationFallback = nextState;

  try {
    localStorage.setItem(STAGE_ROTATION_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write error
  }

  return nextStage;
}

export function SpotDiffGame({
  timeLimitSec,
  playMode,
  playerName,
  user,
  onExitMenu,
  onOpenLeaderboard,
  onUserActivity,
  isFullscreen,
  onToggleFullscreen,
}: SpotDiffGameProps) {
  const activeTimeLimitSec = clampGameTimerSec(timeLimitSec, DEFAULT_SPOTDIFF_TIME_LIMIT_SEC);

  const [stageId, setStageId] = useState<SpotDiffStageId>(() => pickNextSpotDiffStage());
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [stageHintsUsed, setStageHintsUsed] = useState(0);
  const [hintTargetId, setHintTargetId] = useState<string | null>(null);
  const [scorePoints, setScorePoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [remainingSec, setRemainingSec] = useState(activeTimeLimitSec);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [timeBonus, setTimeBonus] = useState(0);
  const [precisionBonus, setPrecisionBonus] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [totalFoundSummary, setTotalFoundSummary] = useState(0);
  const [shakePanel, setShakePanel] = useState<'original' | 'modified' | null>(null);
  const [ripples, setRipples] = useState<WrongRipple[]>([]);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');

  const remainingRef = useRef(activeTimeLimitSec);
  const scorePointsRef = useRef(0);
  const stageMistakesRef = useRef(0);
  const stageHintsRef = useRef(0);
  const currentStageFoundRef = useRef(0);
  const completedRef = useRef(false);
  const shakeTimeoutRef = useRef<number | null>(null);
  const rippleTimeoutsRef = useRef<number[]>([]);

  const stage = SPOTDIFF_STAGES[stageId];
  const totalDiffs = stage.differences.length;

  const finishStage = useCallback(
    async (
      baseScore: number,
      finalFoundCount: number,
      finalMistakes: number,
      finalHints: number,
      timeLeft: number,
      isTimeout: boolean,
    ) => {
      if (completedRef.current) return;
      completedRef.current = true;

      if (isTimeout) {
        soundFx.wrongTap();
      } else {
        soundFx.victory();
      }

      const tBonus = isTimeout ? 0 : Math.max(0, timeLeft * 20);
      const pBonus = isTimeout
        ? 0
        : finalMistakes === 0 && finalHints === 0
          ? 450
          : Math.max(0, 300 - finalMistakes * 50);
      const total = Math.max(0, baseScore + tBonus + pBonus);
      const usedDurationSec = isTimeout
        ? activeTimeLimitSec
        : Math.max(1, activeTimeLimitSec - timeLeft);

      setTimedOut(isTimeout);
      setTimeBonus(tBonus);
      setPrecisionBonus(pBonus);
      setFinalScore(total);
      setTotalFoundSummary(finalFoundCount);
      setGameCompleted(true);

      if (playMode === 'ranked') {
        if (finalFoundCount < 1) {
          setSavingStatus('idle');
          return;
        }
        setSavingStatus('saving');
        try {
          await submitSpotDiffScore({
            playerName,
            score: total,
            stageId,
            foundCount: Math.min(20, Math.max(1, finalFoundCount)),
            mistakes: Math.min(500, Math.max(0, finalMistakes)),
            hintsUsed: Math.min(20, Math.max(0, finalHints)),
            durationSec: Math.min(3600, usedDurationSec),
            user,
          });
          setSavingStatus('saved');
        } catch (err) {
          setSavingStatus('error');
          setSaveError(err instanceof Error ? err.message : 'Gagal menyimpan skor.');
        }
      }
    },
    [activeTimeLimitSec, playMode, playerName, stageId, user],
  );

  useEffect(() => {
    if (!gameStarted && !gameCompleted) {
      remainingRef.current = activeTimeLimitSec;
      setRemainingSec(activeTimeLimitSec);
    }
  }, [activeTimeLimitSec, gameCompleted, gameStarted]);

  // Countdown timer
  useEffect(() => {
    if (!gameStarted || gameCompleted) return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, remainingRef.current - 1);
      remainingRef.current = next;
      setRemainingSec(next);
      if (next === 0) {
        window.clearInterval(timer);
        void finishStage(
          scorePointsRef.current,
          currentStageFoundRef.current,
          stageMistakesRef.current,
          stageHintsRef.current,
          0,
          true,
        );
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finishStage, gameCompleted, gameStarted]);

  const clearFeedbackTimeouts = useCallback(() => {
    if (shakeTimeoutRef.current !== null) {
      window.clearTimeout(shakeTimeoutRef.current);
      shakeTimeoutRef.current = null;
    }
    for (const id of rippleTimeoutsRef.current) {
      window.clearTimeout(id);
    }
    rippleTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearFeedbackTimeouts();
    };
  }, [clearFeedbackTimeouts]);

  const resetSession = useCallback(
    (rotateNextImage: boolean) => {
      onUserActivity();
      clearFeedbackTimeouts();
      completedRef.current = false;
      remainingRef.current = activeTimeLimitSec;
      scorePointsRef.current = 0;
      stageMistakesRef.current = 0;
      stageHintsRef.current = 0;
      currentStageFoundRef.current = 0;

      if (rotateNextImage) {
        setStageId(pickNextSpotDiffStage());
      }
      setFoundIds([]);
      setTotalMistakes(0);
      setStageHintsUsed(0);
      setHintTargetId(null);
      setScorePoints(0);
      setStreak(0);
      setRemainingSec(activeTimeLimitSec);
      setGameStarted(false);
      setGameCompleted(false);
      setTimedOut(false);
      setTimeBonus(0);
      setPrecisionBonus(0);
      setFinalScore(0);
      setTotalFoundSummary(0);
      setShakePanel(null);
      setRipples([]);
      setSavingStatus('idle');
      setSaveError('');
    },
    [activeTimeLimitSec, clearFeedbackTimeouts, onUserActivity],
  );

  const handleSceneClick = (panel: 'original' | 'modified', e: MouseEvent<HTMLDivElement>) => {
    onUserActivity();
    if (gameCompleted || completedRef.current) return;
    if (!gameStarted) setGameStarted(true);

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const normX = ((e.clientX - rect.left) / rect.width) * stage.viewWidth;
    const normY = ((e.clientY - rect.top) / rect.height) * stage.viewHeight;

    const hit = stage.differences.find((d) => {
      if (foundIds.includes(d.id)) return false;
      const dx = normX - d.cx;
      const dy = normY - d.cy;
      return Math.hypot(dx, dy) <= d.r;
    });

    if (hit) {
      soundFx.spotFound();
      const nextFound = [...foundIds, hit.id];
      const nextStreak = streak + 1;
      const gained = 250 + (nextStreak - 1) * 50;
      const nextScore = scorePointsRef.current + gained;

      currentStageFoundRef.current = nextFound.length;
      scorePointsRef.current = nextScore;
      setFoundIds(nextFound);
      setStreak(nextStreak);
      setScorePoints(nextScore);
      if (hintTargetId === hit.id) setHintTargetId(null);

      if (nextFound.length === totalDiffs) {
        void finishStage(
          nextScore,
          nextFound.length,
          stageMistakesRef.current,
          stageHintsRef.current,
          remainingRef.current,
          false,
        );
      }
    } else {
      const alreadyFound = stage.differences.some(
        (d) => foundIds.includes(d.id) && Math.hypot(normX - d.cx, normY - d.cy) <= d.r,
      );
      if (alreadyFound) return;

      soundFx.wrongTap();
      stageMistakesRef.current += 1;
      const nextScore = Math.max(0, scorePointsRef.current - 40);
      scorePointsRef.current = nextScore;
      setTotalMistakes((prev) => prev + 1);
      setStreak(0);
      setScorePoints(nextScore);

      setShakePanel(panel);
      if (shakeTimeoutRef.current !== null) {
        window.clearTimeout(shakeTimeoutRef.current);
      }
      shakeTimeoutRef.current = window.setTimeout(() => {
        shakeTimeoutRef.current = null;
        setShakePanel(null);
      }, 260);

      const rippleId = Date.now() + Math.random();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      setRipples((prev) => [...prev, { id: rippleId, xPct, yPct, panel }]);
      const rippleTimer = window.setTimeout(() => {
        rippleTimeoutsRef.current = rippleTimeoutsRef.current.filter((id) => id !== rippleTimer);
        setRipples((prev) => prev.filter((r) => r.id !== rippleId));
      }, 600);
      rippleTimeoutsRef.current.push(rippleTimer);
    }
  };

  const handleUseHint = () => {
    onUserActivity();
    if (gameCompleted || completedRef.current || stageHintsUsed >= 2) return;
    const remaining = stage.differences.filter((d) => !foundIds.includes(d.id));
    if (remaining.length === 0) return;
    if (!gameStarted) setGameStarted(true);

    stageHintsRef.current += 1;
    const nextScore = Math.max(0, scorePointsRef.current - 100);
    scorePointsRef.current = nextScore;
    setHintTargetId(remaining[0].id);
    setStageHintsUsed((prev) => prev + 1);
    setScorePoints(nextScore);
  };

  const isTimeCritical = gameStarted && !gameCompleted && remainingSec <= 15;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderPanel = (panel: 'original' | 'modified', label: string) => (
    <div className="flex flex-col items-center gap-1 min-h-0">
      <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-300 px-1 w-full shrink-0 leading-tight">
        <span className="font-semibold text-slate-100">{label}</span>
        <span>Ketuk perbedaan</span>
      </div>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Gambar ${label} — ketuk untuk menandai perbedaan`}
        onClick={(e) => handleSceneClick(panel, e)}
        className={`relative ${stage.aspectClass} ${stage.panelWidthClass} overflow-hidden rounded-xl border border-white/20 bg-[#0A3642] shadow-lg cursor-crosshair focus:outline-none ${
          shakePanel === panel ? 'animate-shake border-rose-500/80' : ''
        }`}
      >
        <SpotDiffSceneSvg stageId={stageId} variant={panel} />

        {/* Found Difference Rings (shown identically on both panels) */}
        {stage.differences.map((diff) => {
          const isFound = foundIds.includes(diff.id);
          const isHinted = hintTargetId === diff.id && !isFound;
          if (!isFound && !isHinted) return null;

          return (
            <div
              key={`${panel}-${diff.id}`}
              style={{
                left: `${(diff.cx / stage.viewWidth) * 100}%`,
                top: `${(diff.cy / stage.viewHeight) * 100}%`,
                width: `${((diff.r * 2) / stage.viewWidth) * 100}%`,
                height: `${((diff.r * 2) / stage.viewHeight) * 100}%`,
              }}
              className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-3 ${
                isFound
                  ? 'border-emerald-400 bg-emerald-400/15 shadow-[0_0_0_2px_rgba(6,78,59,0.85)]'
                  : 'border-[#ff422c] bg-[#ff422c]/20 animate-pulse'
              }`}
            />
          );
        })}

        {/* Wrong Click Ripples */}
        {ripples
          .filter((r) => r.panel === panel)
          .map((r) => (
            <div
              key={r.id}
              style={{ left: `${r.xPct}%`, top: `${r.yPct}%` }}
              className="pointer-events-none absolute h-10 w-10 rounded-full border-2 border-rose-400 bg-rose-500/20 animate-ripple-pop"
            />
          ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden overscroll-none select-none touch-manipulation flex flex-col bg-[#115365] text-slate-100">
      {/* Compact Game HUD Header with Prominent Countdown Timer */}
      <header className="shrink-0 border-b border-white/15 bg-[#0D4150]/95 px-3 sm:px-6 py-2">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              onUserActivity();
              onExitMenu();
            }}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ArrowLeft className="h-4 w-4 text-[#ff422c]" />
            <span>Menu</span>
          </button>

          <div className="flex items-center justify-center gap-3 sm:gap-5 text-xs sm:text-sm shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Skor</span>
              <span className="font-mono-num font-bold text-[#ff422c] text-sm sm:text-base">
                {scorePoints.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Prominent Standout Countdown Timer */}
            <div
              aria-label="Hitung mundur waktu permainan"
              className={`flex items-center gap-2 rounded-xl border-2 px-3 sm:px-4 py-1.5 shrink-0 transition-colors ${
                isTimeCritical
                  ? 'border-rose-400 bg-rose-950/90 shadow-[0_0_24px_rgba(244,63,94,0.45)] animate-pulse'
                  : 'border-[#ff422c] bg-[#072B35] shadow-[0_0_20px_rgba(255,66,44,0.32)]'
              }`}
            >
              <Timer className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 ${isTimeCritical ? 'text-rose-400' : 'text-[#ff422c]'}`} />
              <div className="flex flex-col leading-none">
                <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${isTimeCritical ? 'text-rose-300' : 'text-[#ff422c]'}`}>
                  Sisa Waktu
                </span>
                <span className={`font-mono-num text-lg sm:text-2xl font-extrabold tracking-tight ${isTimeCritical ? 'text-rose-100' : 'text-white'}`}>
                  {formatTime(remainingSec)}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Ditemukan</span>
              <span className="font-mono-num font-bold text-emerald-300">
                {foundIds.length}/{totalDiffs}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Salah</span>
              <span className="font-mono-num font-bold text-rose-300">{totalMistakes}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              disabled={stageHintsUsed >= 2 || gameCompleted}
              onClick={handleUseHint}
              aria-label={`Gunakan bantuan, tersisa ${2 - stageHintsUsed}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#ff422c]/60 bg-[#ff422c]/20 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#ff422c]/30 disabled:opacity-40 transition-colors whitespace-nowrap min-h-[40px] min-w-[40px]"
            >
              <Lightbulb className="h-4 w-4 text-[#ff422c]" />
              <span className="hidden sm:inline">Bantuan ({2 - stageHintsUsed})</span>
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Tampilkan layar penuh'}
              title={isFullscreen ? 'Keluar Full Screen' : 'Full Screen'}
              className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-[#0A3642]/80 p-2 text-white hover:bg-[#166479] transition-colors shrink-0 min-h-[40px] min-w-[40px]"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4 text-[#ff422c]" /> : <Maximize2 className="h-4 w-4 text-[#ff422c]" />}
            </button>
            <button
              type="button"
              onClick={() => resetSession(false)}
              aria-label="Ulangi gambar ini"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-[#0A3642]/80 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap min-h-[40px] min-w-[40px]"
            >
              <RotateCcw className="h-4 w-4 text-[#ff422c]" />
              <span className="hidden md:inline">Ulang</span>
            </button>
          </div>
        </div>
      </header>

      {/* Stage Info Strip */}
      <div className="shrink-0 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 pt-1.5 pb-0.5 text-[11px] sm:text-xs text-slate-200">
        <div className="truncate min-w-0">
          <strong className="text-[#ff422c] font-semibold">Odin&apos;s Eye</strong>
          <span aria-hidden="true"> · </span>
          <strong className="text-white font-semibold">{stage.title}</strong>
          <span aria-hidden="true"> · </span>
          <span>{playMode === 'ranked' ? `Pemain: ${playerName}` : 'Mode Santai'}</span>
        </div>

        <span className="font-mono-num text-slate-300 shrink-0 whitespace-nowrap">
          <span className="sm:hidden font-bold text-emerald-300 mr-2">
            {foundIds.length}/{totalDiffs}
          </span>
          {streak > 1 ? `Rentetan ×${streak}` : `Temukan ${totalDiffs} perbedaan`}
        </span>
      </div>

      {/* Dual Comparison Canvas — container-fitted to prevent panel overlap on all screens */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 p-2 sm:p-4 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center [container-type:size]">
          <div className="grid grid-cols-1 landscape:grid-cols-2 lg:grid-cols-2 gap-2.5 sm:gap-5 items-center justify-items-center">
            {renderPanel('original', 'Gambar Asli')}
            {renderPanel('modified', 'Gambar Modifikasi')}
          </div>
        </div>
      </main>

      {/* End Summary Modal */}
      {gameCompleted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="spotdiff-victory-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0E4656] p-6 shadow-2xl">
            <div className={`flex items-center gap-3 mb-2 ${timedOut ? 'text-rose-400' : 'text-emerald-400'}`}>
              {timedOut ? (
                <ClockAlert className="h-6 w-6 shrink-0" />
              ) : (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider">
                {timedOut ? 'Waktu Hitung Mundur Habis' : 'Gambar Selesai'}
              </span>
            </div>

            <h2 id="spotdiff-victory-title" className="font-display text-2xl font-bold text-white">
              {timedOut
                ? `Waktu Habis (${totalFoundSummary}/${totalDiffs} Ditemukan)`
                : `${stage.title} Tuntas (${totalFoundSummary} Perbedaan)`}
            </h2>

            <div className="mt-5 rounded-xl border border-white/15 bg-[#0A3642]/80 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Skor Temuan &amp; Rentetan</span>
                <span className="font-mono-num text-slate-100">{scorePoints.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Bonus Sisa Waktu ({formatTime(remainingSec)})</span>
                <span className="font-mono-num text-slate-100">+{timeBonus.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Bonus Ketelitian ({totalMistakes} salah)</span>
                <span className="font-mono-num text-slate-100">+{precisionBonus.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 pt-2.5 text-base font-bold">
                <span className="text-white">Total Skor Akhir</span>
                <span className="font-mono-num text-[#ff422c]">{finalScore.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-200">
              {playMode === 'casual' && 'Mode santai aktif — skor tidak dimasukkan ke leaderboard.'}
              {playMode === 'ranked' && timedOut && totalFoundSummary < 1 && 'Belum ada perbedaan yang ditemukan sebelum waktu habis — skor tidak disimpan.'}
              {playMode === 'ranked' && savingStatus === 'saving' && 'Menyimpan skor ke papan peringkat...'}
              {playMode === 'ranked' && savingStatus === 'saved' && (
                <span className="text-emerald-300 font-medium">
                  Skor atas nama {playerName} berhasil disimpan ke papan peringkat!
                </span>
              )}
              {playMode === 'ranked' && savingStatus === 'error' && (
                <span className="text-rose-300">Gagal menyimpan skor: {saveError}</span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onExitMenu}
                className="rounded-lg border border-white/20 px-3.5 py-2.5 text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap min-h-[44px]"
              >
                Menu
              </button>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff422c]/60 bg-[#ff422c]/15 px-3.5 py-2.5 text-sm font-medium text-white hover:bg-[#ff422c]/25 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Trophy className="h-4 w-4 text-[#ff422c]" />
                Peringkat
              </button>
              <button
                type="button"
                onClick={() => resetSession(true)}
                className="rounded-lg bg-[#ff422c] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap min-h-[44px]"
              >
                Main Lagi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
