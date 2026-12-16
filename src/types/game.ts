export type AppView = 'ATTRACT' | 'MENU' | 'MEMORY' | 'SPOT_DIFF' | 'LEADERBOARD';

export type GameKind = 'memory' | 'spot_diff';

export type PlayMode = 'ranked' | 'casual';

export type MemoryDifficulty = 'easy' | 'medium' | 'hard';

export type SpotDiffStageId = 'cafe' | 'conservatory' | 'observatory' | 'spbu_sawah' | 'spbu_kincir' | 'spbu_dermaga' | 'spbu_jembatan' | 'spbu_bandara' | 'tbbm_sulawesi' | 'spbu_nelayan';

export type AttractMediaType = 'video' | 'image';

export type AttractMediaPresetId =
  | 'sebuse_video_2'
  | 'sebuse_video_1'
  | 'viking_image'
  | 'arcade_image'
  | 'custom_image'
  | 'custom_video';

export interface AttractMediaConfig {
  mediaType: AttractMediaType;
  presetId: AttractMediaPresetId;
  customImageDataUrl: string;
  customVideoName?: string;
  updatedAtMs: number;
}

export interface PlayerSessionConfig {
  playMode: PlayMode;
  playerName: string;
  memoryDifficulty: MemoryDifficulty;
}

export interface MemoryLeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  difficulty: MemoryDifficulty;
  moves: number;
  durationSec: number;
  accuracy: number;
  ownerUid: string;
  createdAtMs: number;
}

export interface SpotDiffLeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  stageId: SpotDiffStageId;
  foundCount: number;
  mistakes: number;
  hintsUsed: number;
  durationSec: number;
  ownerUid: string;
  createdAtMs: number;
}

export interface PlayerProfileStats {
  displayName: string;
  bestMemoryScore: number;
  bestSpotDiffScore: number;
  gamesPlayed: number;
}

export interface ExistingPlayerOption {
  name: string;
  bestMemoryScore: number;
  bestSpotDiffScore: number;
  gamesCount: number;
}

export interface GameTimerConfig {
  runeRushEasySec: number;
  runeRushMediumSec: number;
  runeRushHardSec: number;
  odinsEyeSec: number;
  updatedAtMs: number;
}
