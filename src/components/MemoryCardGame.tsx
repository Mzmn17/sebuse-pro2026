import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, ClockAlert, Maximize2, Minimize2, RotateCcw, Timer, Trophy } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { MemoryDifficulty, PlayMode } from '../types/game';
import { submitMemoryScore } from '../firebase/leaderboardService';
import { soundFx } from '../utils/sound';

import { clampGameTimerSec } from '../utils/timerStorage';

interface MemoryCardGameProps {
  difficulty: MemoryDifficulty;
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

interface LevelRule {
  label: string;
  gridLabel: string;
  timeLimitSec: number;
  baseMatchPoints: number;
  comboBonus: number;
  mismatchPenalty: number;
  speedPointsPerSec: number;
}

const LEVEL_RULES: Record<MemoryDifficulty, LevelRule> = {
  easy: {
    label: 'Mudah',
    gridLabel: '4×3',
    timeLimitSec: 60,
    baseMatchPoints: 20,
    comboBonus: 5,
    mismatchPenalty: 5,
    speedPointsPerSec: 1,
  },
  medium: {
    label: 'Sedang',
    gridLabel: '4×4',
    timeLimitSec: 90,
    baseMatchPoints: 25,
    comboBonus: 5,
    mismatchPenalty: 5,
    speedPointsPerSec: 1,
  },
  hard: {
    label: 'Sulit',
    gridLabel: '6×4',
    timeLimitSec: 120,
    baseMatchPoints: 30,
    comboBonus: 5,
    mismatchPenalty: 5,
    speedPointsPerSec: 1,
  },
};

interface CardSymbol {
  id: string;
  label: string;
  accent: string;
  renderSvg: () => ReactNode;
}

interface DeckCard {
  uid: number;
  symbolId: string;
  flipped: boolean;
  matched: boolean;
}

const CARD_SYMBOLS: CardSymbol[] = [
  {
    id: 'fehu',
    label: 'ᚠ Fehu',
    accent: '#FBBF24',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#FBBF24" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M22 12 V52 M22 28 L42 14 M22 39 L42 25" stroke="#FCD34D" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'uruz',
    label: 'ᚢ Uruz',
    accent: '#34D399',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#34D399" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M20 52 V14 L42 26 L44 52" stroke="#6EE7B7" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'thurisaz',
    label: 'ᚦ Thurisaz',
    accent: '#FB7185',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#FB7185" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M22 12 V52 M22 21 L42 32 L22 43" stroke="#FDA4AF" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'ansuz',
    label: 'ᚨ Ansuz',
    accent: '#818CF8',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#818CF8" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M22 12 V52 M22 14 L42 24 M22 28 L42 38" stroke="#A5B4FC" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'raido',
    label: 'ᚱ Raido',
    accent: '#2DD4BF',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#2DD4BF" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M20 12 V52 M20 13 L41 24 L20 34 M23 34 L42 52" stroke="#5EEAD4" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'kenaz',
    label: 'ᚲ Kenaz',
    accent: '#FB923C',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#FB923C" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M42 14 L20 32 L42 50" stroke="#FDBA74" strokeWidth="4.6" />
      </svg>
    ),
  },
  {
    id: 'gebo',
    label: 'ᚷ Gebo',
    accent: '#C084FC',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#C084FC" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M18 14 L46 50 M46 14 L18 50" stroke="#D8B4FE" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'wunjo',
    label: 'ᚹ Wunjo',
    accent: '#38BDF8',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M22 12 V52 M22 13 L43 24 L22 36" stroke="#7DD3FC" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'algiz',
    label: 'ᛉ Algiz',
    accent: '#4ADE80',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#4ADE80" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M32 12 V52 M32 32 L16 16 M32 32 L48 16" stroke="#86EFAC" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'sowilo',
    label: 'ᛊ Sowilo',
    accent: '#FACC15',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#FACC15" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M41 12 L20 29 L44 35 L23 52" stroke="#FEF08A" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'tiwaz',
    label: 'ᛏ Tiwaz',
    accent: '#F472B6',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#F472B6" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M32 13 V52 M17 27 L32 13 L47 27" stroke="#F9A8D4" strokeWidth="4.4" />
      </svg>
    ),
  },
  {
    id: 'othala',
    label: 'ᛟ Othala',
    accent: '#F59E0B',
    renderSvg: () => (
      <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="32" r="26" stroke="#F59E0B" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M20 50 L44 25 L32 12 L20 25 L44 50" stroke="#FDE68A" strokeWidth="4.4" />
      </svg>
    ),
  },
];

function getPairCount(diff: MemoryDifficulty): number {
  if (diff === 'easy') return 6;
  if (diff === 'hard') return 12;
  return 8;
}

function buildShuffledDeck(difficulty: MemoryDifficulty): DeckCard[] {
  const count = getPairCount(difficulty);
  const selected = CARD_SYMBOLS.slice(0, count);
  const doubled = [...selected, ...selected].map((sym, idx) => ({
    uid: idx,
    symbolId: sym.id,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = doubled[i];
    doubled[i] = doubled[j];
    doubled[j] = tmp;
  }
  return doubled;
}

export function MemoryCardGame({
  difficulty,
  timeLimitSec,
  playMode,
  playerName,
  user,
  onExitMenu,
  onOpenLeaderboard,
  onUserActivity,
  isFullscreen,
  onToggleFullscreen,
}: MemoryCardGameProps) {
  const rule = LEVEL_RULES[difficulty];
  const activeTimeLimitSec = clampGameTimerSec(timeLimitSec, rule.timeLimitSec);
  const totalPairs = getPairCount(difficulty);

  const [cards, setCards] = useState<DeckCard[]>(() => buildShuffledDeck(difficulty));
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [streak, setStreak] = useState(0);
  const [matchPoints, setMatchPoints] = useState(0);
  const [remainingSec, setRemainingSec] = useState(activeTimeLimitSec);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [speedBonus, setSpeedBonus] = useState(0);
  const [accuracyBonus, setAccuracyBonus] = useState(0);
  const [finalAccuracy, setFinalAccuracy] = useState(100);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');

  const lockTimeoutRef = useRef<number | null>(null);
  const remainingRef = useRef(activeTimeLimitSec);
  const movesRef = useRef(0);
  const matchedPairsRef = useRef(0);
  const matchPointsRef = useRef(0);
  const completedRef = useRef(false);

  const symbolMap = useMemo(() => new Map(CARD_SYMBOLS.map((s) => [s.id, s])), []);

  const finishGame = useCallback(
    async (
      totalMoves: number,
      totalMatched: number,
      baseMatchPoints: number,
      timeLeft: number,
      isTimeout: boolean,
    ) => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (lockTimeoutRef.current) {
        window.clearTimeout(lockTimeoutRef.current);
        lockTimeoutRef.current = null;
      }

      if (isTimeout) {
        soundFx.wrongTap();
      } else {
        soundFx.victory();
      }

      const acc =
        totalMoves > 0 ? Math.min(100, Math.round((totalMatched / totalMoves) * 100)) : 100;
      const spdBonus = isTimeout ? 0 : Math.max(0, timeLeft * rule.speedPointsPerSec);
      const accBonus = isTimeout ? 0 : acc;
      const total = Math.max(0, baseMatchPoints + spdBonus + accBonus);
      const usedDurationSec = isTimeout
        ? activeTimeLimitSec
        : Math.max(1, activeTimeLimitSec - timeLeft);

      setTimedOut(isTimeout);
      setSpeedBonus(spdBonus);
      setAccuracyBonus(accBonus);
      setFinalAccuracy(acc);
      setFinalScore(total);
      setIsChecking(false);
      setGameCompleted(true);

      if (playMode === 'ranked') {
        if (isTimeout && total === 0) {
          setSavingStatus('idle');
          return;
        }
        setSavingStatus('saving');
        try {
          await submitMemoryScore({
            playerName,
            score: total,
            difficulty,
            moves: Math.min(999, Math.max(1, totalMoves)),
            durationSec: Math.min(3600, usedDurationSec),
            accuracy: acc,
            user,
          });
          setSavingStatus('saved');
        } catch (err) {
          setSavingStatus('error');
          setSaveError(err instanceof Error ? err.message : 'Gagal menyimpan skor.');
        }
      }
    },
    [activeTimeLimitSec, difficulty, playMode, playerName, rule.speedPointsPerSec, user],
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
        void finishGame(
          movesRef.current,
          matchedPairsRef.current,
          matchPointsRef.current,
          0,
          true,
        );
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finishGame, gameCompleted, gameStarted]);

  useEffect(() => {
    return () => {
      if (lockTimeoutRef.current) window.clearTimeout(lockTimeoutRef.current);
    };
  }, []);

  const resetGame = useCallback(() => {
    onUserActivity();
    if (lockTimeoutRef.current) window.clearTimeout(lockTimeoutRef.current);
    completedRef.current = false;
    remainingRef.current = activeTimeLimitSec;
    movesRef.current = 0;
    matchedPairsRef.current = 0;
    matchPointsRef.current = 0;

    setCards(buildShuffledDeck(difficulty));
    setSelectedIds([]);
    setIsChecking(false);
    setMoves(0);
    setMatchedPairs(0);
    setStreak(0);
    setMatchPoints(0);
    setRemainingSec(activeTimeLimitSec);
    setGameStarted(false);
    setGameCompleted(false);
    setTimedOut(false);
    setFinalScore(0);
    setSpeedBonus(0);
    setAccuracyBonus(0);
    setFinalAccuracy(100);
    setSavingStatus('idle');
    setSaveError('');
  }, [activeTimeLimitSec, difficulty, onUserActivity]);

  const handleCardClick = (uid: number) => {
    onUserActivity();
    if (isChecking || gameCompleted || completedRef.current) return;
    const clicked = cards.find((c) => c.uid === uid);
    if (!clicked || clicked.flipped || clicked.matched) return;

    if (!gameStarted) setGameStarted(true);
    soundFx.flip();

    const updatedCards = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedIds, uid];
    setCards(updatedCards);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setIsChecking(true);
      const nextMoves = moves + 1;
      movesRef.current = nextMoves;
      setMoves(nextMoves);

      const [firstId, secondId] = nextSelected;
      const firstCard = updatedCards.find((c) => c.uid === firstId);
      const secondCard = updatedCards.find((c) => c.uid === secondId);

      if (firstCard && secondCard && firstCard.symbolId === secondCard.symbolId) {
        const nextStreak = streak + 1;
        const gained = rule.baseMatchPoints + (nextStreak >= 2 ? rule.comboBonus : 0);
        const nextMatchPoints = matchPoints + gained;
        const nextMatchedPairs = matchedPairs + 1;

        lockTimeoutRef.current = window.setTimeout(() => {
          if (completedRef.current) return;
          soundFx.match();
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c,
            ),
          );
          matchedPairsRef.current = nextMatchedPairs;
          matchPointsRef.current = nextMatchPoints;
          setStreak(nextStreak);
          setMatchPoints(nextMatchPoints);
          setMatchedPairs(nextMatchedPairs);
          setSelectedIds([]);
          setIsChecking(false);

          if (nextMatchedPairs === totalPairs) {
            void finishGame(
              nextMoves,
              nextMatchedPairs,
              nextMatchPoints,
              remainingRef.current,
              false,
            );
          }
        }, 280);
      } else {
        const nextMatchPoints =
          nextMoves > 2 ? Math.max(0, matchPoints - rule.mismatchPenalty) : matchPoints;
        lockTimeoutRef.current = window.setTimeout(() => {
          if (completedRef.current) return;
          soundFx.mismatch();
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c,
            ),
          );
          matchPointsRef.current = nextMatchPoints;
          setStreak(0);
          setMatchPoints(nextMatchPoints);
          setSelectedIds([]);
          setIsChecking(false);
        }, 680);
      }
    }
  };

  // Responsive grid columns & viewport-fitted card sizing (no vertical scrolling on any screen)
  const gridClass =
    difficulty === 'easy'
      ? 'grid-cols-3 landscape:grid-cols-4 sm:grid-cols-4'
      : difficulty === 'hard'
        ? 'grid-cols-4 landscape:grid-cols-6 lg:grid-cols-6 [@media(orientation:landscape)_and_(max-height:520px)]:!grid-cols-8'
        : 'grid-cols-4 [@media(orientation:landscape)_and_(max-height:520px)]:!grid-cols-8';

  const cardSizeClass =
    difficulty === 'easy'
      ? 'w-[min(calc((100cqw_-_1.25rem)/3),calc((100cqh_-_2rem)/4*0.9),165px)] landscape:w-[min(calc((100cqw_-_2.5rem)/4),calc((100cqh_-_1.75rem)/3*0.9),170px)] sm:w-[min(calc((100cqw_-_2.5rem)/4),calc((100cqh_-_1.75rem)/3*0.9),170px)]'
      : difficulty === 'hard'
        ? 'w-[min(calc((100cqw_-_2rem)/4),calc((100cqh_-_3rem)/6*0.9),135px)] landscape:w-[min(calc((100cqw_-_4rem)/6),calc((100cqh_-_2.5rem)/4*0.9),145px)] lg:w-[min(calc((100cqw_-_4rem)/6),calc((100cqh_-_2.5rem)/4*0.9),145px)] [@media(orientation:landscape)_and_(max-height:520px)]:!w-[min(calc((100cqw_-_4.25rem)/8),calc((100cqh_-_1.5rem)/3*0.9),130px)]'
        : 'w-[min(calc((100cqw_-_2.25rem)/4),calc((100cqh_-_2.5rem)/4*0.9),150px)] [@media(orientation:landscape)_and_(max-height:520px)]:!w-[min(calc((100cqw_-_4.25rem)/8),calc((100cqh_-_1rem)/2*0.9),150px)]';

  const accuracyLive = moves > 0 ? Math.min(100, Math.round((matchedPairs / moves) * 100)) : 100;
  const isTimeCritical = gameStarted && !gameCompleted && remainingSec <= 10;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#115365] text-slate-100">
      {/* Compact Game HUD Header with Prominent Countdown Timer */}
      <header className="shrink-0 border-b border-white/15 bg-[#0D4150]/95 px-3 sm:px-6 py-2">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onUserActivity();
              onExitMenu();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ArrowLeft className="h-4 w-4 text-[#ff422c]" />
            <span>Menu</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm overflow-x-auto">
            <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Skor</span>
              <span className="font-mono-num font-bold text-[#ff422c] text-sm sm:text-base">
                {matchPoints.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Prominent Standout Countdown Timer */}
            <div
              aria-label="Hitung mundur waktu permainan"
              className={`flex items-center gap-2 rounded-xl border-2 px-3.5 sm:px-4 py-1.5 shrink-0 transition-colors ${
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

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Pasang</span>
              <span className="font-mono-num font-bold text-white">
                {matchedPairs}/{totalPairs}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-slate-300">Langkah</span>
              <span className="font-mono-num font-bold text-white">{moves}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Tampilkan layar penuh'}
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-[#0A3642]/80 p-2 text-white hover:bg-[#166479] transition-colors shrink-0 min-h-[40px] min-w-[40px]"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4 text-[#ff422c]" /> : <Maximize2 className="h-4 w-4 text-[#ff422c]" />}
            </button>
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <RotateCcw className="h-4 w-4 text-[#ff422c]" />
              <span className="hidden sm:inline">Ulang</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sub-strip showing chosen difficulty & player mode */}
      <div className="shrink-0 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 pt-2 pb-0.5 text-[11px] sm:text-xs text-slate-200">
        <span className="truncate">
          <strong className="text-emerald-300 font-semibold">Rune Rush</strong>
          <span aria-hidden="true"> · </span>
          <strong className="text-[#ff422c] font-semibold">
            Level {rule.label} ({rule.gridLabel})
          </strong>
          <span aria-hidden="true"> · </span>
          <span>{rule.baseMatchPoints} pts/pasang</span>
          <span aria-hidden="true"> · </span>
          {playMode === 'ranked' ? `Pemain: ${playerName}` : 'Mode Santai'}
        </span>
        <span className="font-mono-num shrink-0">
          {streak > 1 ? `Kombo ${streak}× (+${rule.comboBonus})` : `Akurasi ${accuracyLive}%`}
        </span>
      </div>

      {/* Main Card Table Area — locked to remaining viewport height */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 min-h-0 p-2 sm:p-4 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center [container-type:size]">
          <div className={`grid w-fit gap-1.5 sm:gap-2.5 lg:gap-3 ${gridClass}`}>
            {cards.map((card) => {
              const symbol = symbolMap.get(card.symbolId);
              const isRevealed = card.flipped || card.matched;

              return (
                <button
                  key={card.uid}
                  type="button"
                  disabled={isRevealed || isChecking || gameCompleted}
                  onClick={() => handleCardClick(card.uid)}
                  aria-label={isRevealed ? symbol?.label || 'Kartu rune terbuka' : 'Kartu rune tertutup'}
                  className={`group perspective-1000 relative aspect-[9/10] ${cardSizeClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff422c] rounded-xl`}
                >
                  <div
                    className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-out ${
                      isRevealed ? 'rotate-y-180' : 'group-hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Card Back — Nordic Runestone Emblem */}
                    <div className="backface-hidden absolute inset-0 flex items-center justify-center rounded-xl border border-[#ff422c]/50 bg-[#0A3642] p-1 sm:p-1.5 shadow-md">
                      <div className="flex h-full w-full items-center justify-center rounded-lg border border-[#ff422c]/40 bg-[radial-gradient(circle_at_center,_rgba(255,66,44,0.22),_transparent_72%)]">
                        <svg viewBox="0 0 40 40" className="h-1/2 w-1/2 max-h-10 max-w-10 text-[#ff422c]/90" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <polygon points="20,4 34,20 20,36 6,20" />
                          <path d="M20 8 V32 M12 18 L20 11 L28 18" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="20" cy="20" r="3.5" />
                        </svg>
                      </div>
                    </div>

                    {/* Card Front — Carved Nordic Rune Tablet */}
                    <div
                      className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 p-1 sm:p-2 shadow-md transition-colors ${
                        card.matched
                          ? 'border-emerald-400 bg-[#0C4D46] shadow-[0_0_16px_rgba(52,211,153,0.22)]'
                          : 'border-[#ff422c]/80 bg-[#0A3642]'
                      }`}
                    >
                      {symbol?.renderSvg()}
                      <span className="mt-0.5 sm:mt-1 text-[9px] sm:text-xs font-semibold text-white truncate max-w-full px-0.5 leading-tight">
                        {symbol?.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* End Summary Modal (Cleared or Timed Out) */}
      {gameCompleted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="memory-victory-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0E4656] p-6 shadow-2xl">
            <div className={`flex items-center gap-3 mb-2 ${timedOut ? 'text-rose-400' : 'text-emerald-400'}`}>
              {timedOut ? (
                <ClockAlert className="h-6 w-6 shrink-0" />
              ) : (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider">
                {timedOut ? 'Waktu Hitung Mundur Habis' : `Level ${rule.label} Selesai`}
              </span>
            </div>

            <h2 id="memory-victory-title" className="font-display text-2xl font-bold text-white">
              {timedOut ? 'Waktu Habis' : 'Semua Pasangan Ditemukan'}
            </h2>

            <div className="mt-5 rounded-xl border border-white/15 bg-[#0A3642]/80 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300">
                  Pasangan &amp; Kombo (+{rule.baseMatchPoints}/psg, +{rule.comboBonus} beruntun)
                </span>
                <span className="font-mono-num text-slate-100 shrink-0">{matchPoints.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300">
                  Bonus Sisa Waktu (+1/dtk · {formatTime(remainingSec)})
                </span>
                <span className="font-mono-num text-slate-100 shrink-0">+{speedBonus.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300">Bonus Akurasi ({finalAccuracy}%)</span>
                <span className="font-mono-num text-slate-100 shrink-0">+{accuracyBonus.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 pt-2.5 text-base font-bold">
                <span className="text-white">Total Skor Akhir</span>
                <span className="font-mono-num text-[#ff422c]">{finalScore.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-200">
              {playMode === 'casual' && 'Mode santai aktif — skor tidak dimasukkan ke leaderboard.'}
              {playMode === 'ranked' && timedOut && finalScore === 0 && 'Belum ada skor terkumpul sebelum waktu habis.'}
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
                className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap min-h-[44px]"
              >
                Menu Utama
              </button>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff422c]/60 bg-[#ff422c]/15 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#ff422c]/25 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Trophy className="h-4 w-4 text-[#ff422c]" />
                Leaderboard
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-lg bg-[#ff422c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap min-h-[44px]"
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

