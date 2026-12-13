import type { GameTimerConfig, MemoryDifficulty } from '../types/game';

const GAME_TIMER_STORAGE_KEY = 'sebuse_game_timers_v1';

export const MIN_GAME_TIMER_SEC = 15;
export const MAX_GAME_TIMER_SEC = 1800;

export const DEFAULT_GAME_TIMER_CONFIG: GameTimerConfig = {
  runeRushEasySec: 60,
  runeRushMediumSec: 90,
  runeRushHardSec: 120,
  odinsEyeSec: 180,
  updatedAtMs: 0,
};

export function clampGameTimerSec(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(MIN_GAME_TIMER_SEC, Math.min(MAX_GAME_TIMER_SEC, Math.round(num)));
}

export function sanitizeGameTimerConfig(raw: Partial<GameTimerConfig> | null | undefined): GameTimerConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_GAME_TIMER_CONFIG;
  }
  return {
    runeRushEasySec: clampGameTimerSec(raw.runeRushEasySec, DEFAULT_GAME_TIMER_CONFIG.runeRushEasySec),
    runeRushMediumSec: clampGameTimerSec(raw.runeRushMediumSec, DEFAULT_GAME_TIMER_CONFIG.runeRushMediumSec),
    runeRushHardSec: clampGameTimerSec(raw.runeRushHardSec, DEFAULT_GAME_TIMER_CONFIG.runeRushHardSec),
    odinsEyeSec: clampGameTimerSec(raw.odinsEyeSec, DEFAULT_GAME_TIMER_CONFIG.odinsEyeSec),
    updatedAtMs: typeof raw.updatedAtMs === 'number' && Number.isFinite(raw.updatedAtMs) ? raw.updatedAtMs : 0,
  };
}

export function loadLocalGameTimerConfig(): GameTimerConfig {
  try {
    const raw = localStorage.getItem(GAME_TIMER_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_TIMER_CONFIG;
    return sanitizeGameTimerConfig(JSON.parse(raw) as Partial<GameTimerConfig>);
  } catch {
    return DEFAULT_GAME_TIMER_CONFIG;
  }
}

export function saveLocalGameTimerConfig(config: GameTimerConfig): void {
  try {
    localStorage.setItem(GAME_TIMER_STORAGE_KEY, JSON.stringify(sanitizeGameTimerConfig(config)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRuneRushDurationSec(config: GameTimerConfig, difficulty: MemoryDifficulty): number {
  if (difficulty === 'easy') return clampGameTimerSec(config.runeRushEasySec, DEFAULT_GAME_TIMER_CONFIG.runeRushEasySec);
  if (difficulty === 'hard') return clampGameTimerSec(config.runeRushHardSec, DEFAULT_GAME_TIMER_CONFIG.runeRushHardSec);
  return clampGameTimerSec(config.runeRushMediumSec, DEFAULT_GAME_TIMER_CONFIG.runeRushMediumSec);
}

export function formatCountdownLabel(sec: number): string {
  const safe = clampGameTimerSec(sec, 60);
  if (safe < 60) {
    return `${safe} Detik`;
  }
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (rem === 0) {
    return `${mins} Menit`;
  }
  return `${mins} Mnt ${rem} Dtk`;
}

export function formatTimeMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

