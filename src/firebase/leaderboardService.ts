import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './client';
import type {
  AttractMediaConfig,
  AttractMediaPresetId,
  GameKind,
  GameTimerConfig,
  MemoryDifficulty,
  MemoryLeaderboardEntry,
  PlayerProfileStats,
  SpotDiffLeaderboardEntry,
  SpotDiffStageId,
} from '../types/game';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  loadLocalAttractMediaConfig,
  saveLocalAttractMediaConfig,
} from '../utils/mediaStorage';
import {
  loadLocalGameTimerConfig,
  sanitizeGameTimerConfig,
  saveLocalGameTimerConfig,
} from '../utils/timerStorage';

const PLAYER_NAME_REGEX = /^[a-zA-Z0-9 _.-]+$/;

export const EMPTY_PLAYER_PROFILE: PlayerProfileStats = {
  displayName: 'Belum Terhubung',
  bestMemoryScore: 0,
  bestSpotDiffScore: 0,
  gamesPlayed: 0,
};

export function sanitizePlayerName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9 _.-]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 24);
  if (cleaned.length < 2 || !PLAYER_NAME_REGEX.test(cleaned)) {
    return 'Pemain';
  }
  return cleaned;
}

export function isValidPlayerNameInput(raw: string): boolean {
  const trimmed = raw.trim();
  return trimmed.length >= 2 && trimmed.length <= 24 && PLAYER_NAME_REGEX.test(trimmed);
}

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(val) ? val : min);
  return Math.max(min, Math.min(max, n));
}

function makeDocId(uid: string): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'user';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanUid}_${Date.now()}_${rand}`.slice(0, 120);
}

export function subscribeMemoryLeaderboard(
  user: User | null,
  authReady: boolean,
  onData: (entries: MemoryLeaderboardEntry[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  if (!authReady || !user) {
    onData([]);
    return () => {};
  }

  const path = 'memory_scores';
  const q = query(
    collection(db, path),
    where('score', '>=', 0),
    orderBy('score', 'desc'),
    limit(500),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: MemoryLeaderboardEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdAtMs =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
        return {
          id: d.id,
          playerName: String(data.playerName ?? 'Pemain'),
          score: Number(data.score ?? 0),
          difficulty: (data.difficulty as MemoryDifficulty) || 'medium',
          moves: Number(data.moves ?? 1),
          durationSec: Number(data.durationSec ?? 1),
          accuracy: Number(data.accuracy ?? 100),
          ownerUid: String(data.ownerUid ?? ''),
          createdAtMs,
        };
      });
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeSpotDiffLeaderboard(
  user: User | null,
  authReady: boolean,
  onData: (entries: SpotDiffLeaderboardEntry[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  if (!authReady || !user) {
    onData([]);
    return () => {};
  }

  const path = 'spot_diff_scores';
  const q = query(
    collection(db, path),
    where('score', '>=', 0),
    orderBy('score', 'desc'),
    limit(500),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: SpotDiffLeaderboardEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdAtMs =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
        return {
          id: d.id,
          playerName: String(data.playerName ?? 'Pemain'),
          score: Number(data.score ?? 0),
          stageId: (data.stageId as SpotDiffStageId) || 'cafe',
          foundCount: Number(data.foundCount ?? 6),
          mistakes: Number(data.mistakes ?? 0),
          hintsUsed: Number(data.hintsUsed ?? 0),
          durationSec: Number(data.durationSec ?? 1),
          ownerUid: String(data.ownerUid ?? ''),
          createdAtMs,
        };
      });
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function fetchPlayerProfile(user: User | null): Promise<PlayerProfileStats> {
  if (!user) return EMPTY_PLAYER_PROFILE;
  const path = `players/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'players', user.uid));
    if (!snap.exists()) {
      return {
        displayName: user.displayName?.slice(0, 40) || user.email?.slice(0, 40) || 'Pemain Cloud',
        bestMemoryScore: 0,
        bestSpotDiffScore: 0,
        gamesPlayed: 0,
      };
    }
    const data = snap.data();
    return {
      displayName: String(data.displayName ?? user.displayName ?? user.email ?? 'Pemain Cloud'),
      bestMemoryScore: Number(data.bestMemoryScore ?? 0),
      bestSpotDiffScore: Number(data.bestSpotDiffScore ?? 0),
      gamesPlayed: Number(data.gamesPlayed ?? 0),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function upsertCloudProfile(
  user: User,
  kind: 'memory' | 'spot_diff',
  score: number,
  playerName: string,
): Promise<void> {
  const path = `players/${user.uid}`;
  const docRef = doc(db, 'players', user.uid);
  const safeDisplayName = (playerName || user.displayName || user.email || 'Pemain Cloud').slice(0, 40);
  const clampedScore = clampInt(score, 0, 1000000);

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        displayName: safeDisplayName,
        bestMemoryScore: kind === 'memory' ? clampedScore : 0,
        bestSpotDiffScore: kind === 'spot_diff' ? clampedScore : 0,
        gamesPlayed: 1,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      const prevMemory = clampInt(Number(prev.bestMemoryScore ?? 0), 0, 1000000);
      const prevSpotDiff = clampInt(Number(prev.bestSpotDiffScore ?? 0), 0, 1000000);
      const prevPlayed = clampInt(Number(prev.gamesPlayed ?? 0), 0, 999999);
      await updateDoc(docRef, {
        displayName: safeDisplayName,
        bestMemoryScore: kind === 'memory' ? Math.max(prevMemory, clampedScore) : prevMemory,
        bestSpotDiffScore: kind === 'spot_diff' ? Math.max(prevSpotDiff, clampedScore) : prevSpotDiff,
        gamesPlayed: prevPlayed + 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitMemoryScore(params: {
  playerName: string;
  score: number;
  difficulty: MemoryDifficulty;
  moves: number;
  durationSec: number;
  accuracy: number;
  user: User | null;
}): Promise<MemoryLeaderboardEntry> {
  if (!params.user) {
    throw new Error('Hubungkan akun Firebase terlebih dahulu di Menu Admin untuk menyimpan skor.');
  }
  if (!params.user.emailVerified) {
    throw new Error('Email belum diverifikasi. Silakan klik tautan verifikasi di kotak masuk email Anda terlebih dahulu.');
  }

  const safeName = sanitizePlayerName(params.playerName);
  const safeScore = clampInt(params.score, 0, 1000000);
  const safeMoves = clampInt(params.moves, 1, 999);
  const safeDuration = clampInt(params.durationSec, 1, 3600);
  const safeAccuracy = clampInt(params.accuracy, 0, 100);

  const scoreId = makeDocId(params.user.uid);
  const path = `memory_scores/${scoreId}`;
  try {
    await setDoc(doc(db, 'memory_scores', scoreId), {
      playerName: safeName,
      score: safeScore,
      difficulty: params.difficulty,
      moves: safeMoves,
      durationSec: safeDuration,
      accuracy: safeAccuracy,
      ownerUid: params.user.uid,
      createdAt: serverTimestamp(),
    });
    await upsertCloudProfile(params.user, 'memory', safeScore, safeName);
    return {
      id: scoreId,
      playerName: safeName,
      score: safeScore,
      difficulty: params.difficulty,
      moves: safeMoves,
      durationSec: safeDuration,
      accuracy: safeAccuracy,
      ownerUid: params.user.uid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitSpotDiffScore(params: {
  playerName: string;
  score: number;
  stageId: SpotDiffStageId;
  foundCount: number;
  mistakes: number;
  hintsUsed: number;
  durationSec: number;
  user: User | null;
}): Promise<SpotDiffLeaderboardEntry> {
  if (!params.user) {
    throw new Error('Hubungkan akun Firebase terlebih dahulu di Menu Admin untuk menyimpan skor.');
  }
  if (!params.user.emailVerified) {
    throw new Error('Email belum diverifikasi. Silakan klik tautan verifikasi di kotak masuk email Anda terlebih dahulu.');
  }

  const safeName = sanitizePlayerName(params.playerName);
  const safeScore = clampInt(params.score, 0, 1000000);
  const safeFound = clampInt(params.foundCount, 1, 20);
  const safeMistakes = clampInt(params.mistakes, 0, 500);
  const safeHints = clampInt(params.hintsUsed, 0, 20);
  const safeDuration = clampInt(params.durationSec, 1, 3600);

  const scoreId = makeDocId(params.user.uid);
  const path = `spot_diff_scores/${scoreId}`;
  try {
    await setDoc(doc(db, 'spot_diff_scores', scoreId), {
      playerName: safeName,
      score: safeScore,
      stageId: params.stageId,
      foundCount: safeFound,
      mistakes: safeMistakes,
      hintsUsed: safeHints,
      durationSec: safeDuration,
      ownerUid: params.user.uid,
      createdAt: serverTimestamp(),
    });
    await upsertCloudProfile(params.user, 'spot_diff', safeScore, safeName);
    return {
      id: scoreId,
      playerName: safeName,
      score: safeScore,
      stageId: params.stageId,
      foundCount: safeFound,
      mistakes: safeMistakes,
      hintsUsed: safeHints,
      durationSec: safeDuration,
      ownerUid: params.user.uid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resetGameLeaderboard(
  kind: GameKind,
  user: User | null,
): Promise<{ deletedCount: number; skippedCount: number }> {
  if (!user) {
    throw new Error('Hubungkan akun Firebase terlebih dahulu untuk mereset peringkat.');
  }
  if (!user.emailVerified) {
    throw new Error('Email belum diverifikasi. Verifikasi email Anda terlebih dahulu untuk mereset peringkat.');
  }

  const path = kind === 'memory' ? 'memory_scores' : 'spot_diff_scores';
  try {
    const q = query(collection(db, path), where('score', '>=', 0), limit(450));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return { deletedCount: 0, skippedCount: 0 };
    }

    const isAdminUser =
      user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified;
    const docsToDelete = isAdminUser
      ? snapshot.docs
      : snapshot.docs.filter((d) => d.data().ownerUid === user.uid);
    const skippedCount = snapshot.docs.length - docsToDelete.length;

    if (docsToDelete.length > 0) {
      const batch = writeBatch(db);
      for (const docSnap of docsToDelete) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
    }

    return {
      deletedCount: docsToDelete.length,
      skippedCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAttractMediaConfig(
  user: User | null,
  authReady: boolean,
  onData: (config: AttractMediaConfig) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const localFallback = loadLocalAttractMediaConfig();
  if (!authReady || !user) {
    onData(localFallback);
    return () => {};
  }

  const path = 'app_settings/attract';
  return onSnapshot(
    doc(db, 'app_settings', 'attract'),
    (snap) => {
      if (!snap.exists()) {
        onData(loadLocalAttractMediaConfig());
        return;
      }
      const data = snap.data();
      const validPresets: AttractMediaPresetId[] = [
        'sebuse_video_2',
        'sebuse_video_1',
        'viking_image',
        'arcade_image',
        'custom_image',
        'custom_video',
      ];
      const presetId = validPresets.includes(data.presetId as AttractMediaPresetId)
        ? (data.presetId as AttractMediaPresetId)
        : 'sebuse_video_2';
      const updatedAtMs =
        data.updatedAt && typeof data.updatedAt.toMillis === 'function'
          ? data.updatedAt.toMillis()
          : Date.now();

      const next: AttractMediaConfig = {
        mediaType: data.mediaType === 'image' ? 'image' : 'video',
        presetId,
        customImageDataUrl:
          typeof data.customImageDataUrl === 'string' ? data.customImageDataUrl : '',
        updatedAtMs,
      };
      saveLocalAttractMediaConfig(next);
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function saveAttractMediaConfig(
  config: AttractMediaConfig,
  user: User | null,
): Promise<{ savedTo: 'firebase' | 'device'; note?: string }> {
  saveLocalAttractMediaConfig(config);

  if (config.presetId === 'custom_video') {
    return {
      savedTo: 'device',
      note: 'Video kustom disimpan di perangkat ini agar pemutaran tetap instan.',
    };
  }

  const isAdminUser = Boolean(
    user && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified,
  );
  if (!user || !isAdminUser) {
    return { savedTo: 'device' };
  }

  const path = 'app_settings/attract';
  try {
    await setDoc(doc(db, 'app_settings', 'attract'), {
      mediaType: config.mediaType,
      presetId: config.presetId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'sebuse_video_2',
      customImageDataUrl:
        config.presetId === 'custom_image' ? (config.customImageDataUrl || '').slice(0, 400000) : '',
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    return { savedTo: 'firebase' };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeGameTimerConfig(
  user: User | null,
  authReady: boolean,
  onData: (config: GameTimerConfig) => void,
): Unsubscribe {
  const localFallback = loadLocalGameTimerConfig();
  if (!authReady || !user) {
    onData(localFallback);
    return () => {};
  }

  return onSnapshot(
    doc(db, 'game_timers', 'default'),
    (snap) => {
      if (!snap.exists()) {
        onData(loadLocalGameTimerConfig());
        return;
      }
      const data = snap.data();
      const updatedAtMs =
        data.updatedAt && typeof data.updatedAt.toMillis === 'function'
          ? data.updatedAt.toMillis()
          : Date.now();
      const next = sanitizeGameTimerConfig({
        runeRushEasySec: Number(data.runeRushEasySec),
        runeRushMediumSec: Number(data.runeRushMediumSec),
        runeRushHardSec: Number(data.runeRushHardSec),
        odinsEyeSec: Number(data.odinsEyeSec),
        updatedAtMs,
      });
      saveLocalGameTimerConfig(next);
      onData(next);
    },
    (error) => {
      // Fall back silently to local config if Firestore rules on user project are not yet updated
      console.warn('Timer config Firestore sync fallback:', error instanceof Error ? error.message : error);
      onData(loadLocalGameTimerConfig());
    },
  );
}

export async function saveGameTimerConfig(
  config: GameTimerConfig,
  user: User | null,
): Promise<{ savedTo: 'firebase' | 'device'; note?: string }> {
  const sanitized = sanitizeGameTimerConfig({
    ...config,
    updatedAtMs: Date.now(),
  });
  saveLocalGameTimerConfig(sanitized);

  const isAdminUser = Boolean(
    user && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified,
  );
  if (!user || !isAdminUser) {
    return { savedTo: 'device' };
  }

  try {
    await setDoc(doc(db, 'game_timers', 'default'), {
      runeRushEasySec: sanitized.runeRushEasySec,
      runeRushMediumSec: sanitized.runeRushMediumSec,
      runeRushHardSec: sanitized.runeRushHardSec,
      odinsEyeSec: sanitized.odinsEyeSec,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    return { savedTo: 'firebase' };
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    if (code === 'permission-denied' || (error instanceof Error && error.message.toLowerCase().includes('permission'))) {
      return {
        savedTo: 'device',
        note: 'Pengaturan waktu disimpan di perangkat ini.',
      };
    }
    handleFirestoreError(error, OperationType.WRITE, 'game_timers/default');
  }
}
