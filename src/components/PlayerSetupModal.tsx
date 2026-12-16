import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  Check,
  Coffee,
  Layers,
  Play,
  Search,
  Shuffle,
  User as UserIcon,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  ExistingPlayerOption,
  GameKind,
  GameTimerConfig,
  MemoryDifficulty,
  PlayerSessionConfig,
  PlayMode,
} from '../types/game';
import { isValidPlayerNameInput } from '../firebase/leaderboardService';
import { formatCountdownLabel, getRuneRushDurationSec } from '../utils/timerStorage';

interface PlayerSetupModalProps {
  game: GameKind;
  initialDifficulty: MemoryDifficulty;
  existingPlayers: ExistingPlayerOption[];
  timerConfig: GameTimerConfig;
  onCancel: () => void;
  onStart: (config: PlayerSessionConfig) => void;
}

type NameSelectionMode = 'new' | 'existing';

const DIFFICULTY_META: {
  id: MemoryDifficulty;
  label: string;
  grid: string;
  pointsLabel: string;
}[] = [
  {
    id: 'easy',
    label: 'Mudah',
    grid: '4×3 (6 pasang)',
    pointsLabel: '+20/pasang',
  },
  {
    id: 'medium',
    label: 'Sedang',
    grid: '4×4 (8 pasang)',
    pointsLabel: '+25/pasang',
  },
  {
    id: 'hard',
    label: 'Sulit',
    grid: '6×4 (12 pasang)',
    pointsLabel: '+30/pasang',
  },
];

function normalizeNameKey(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function PlayerSetupModal({
  game,
  initialDifficulty,
  existingPlayers,
  timerConfig,
  onCancel,
  onStart,
}: PlayerSetupModalProps) {
  const [playMode, setPlayMode] = useState<PlayMode>('ranked');
  const [memoryDifficulty, setMemoryDifficulty] = useState<MemoryDifficulty>(initialDifficulty);
  const [nameMode, setNameMode] = useState<NameSelectionMode>('new');
  const [playerName, setPlayerName] = useState('');
  const [selectedExistingName, setSelectedExistingName] = useState<string>(
    () => existingPlayers[0]?.name ?? '',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const duplicatePlayer = useMemo(() => {
    const key = normalizeNameKey(playerName);
    if (!key) return null;
    return existingPlayers.find((p) => normalizeNameKey(p.name) === key) ?? null;
  }, [existingPlayers, playerName]);

  const filteredExistingPlayers = useMemo(() => {
    const q = normalizeNameKey(searchQuery);
    if (!q) return existingPlayers;
    return existingPlayers.filter((p) => normalizeNameKey(p.name).includes(q));
  }, [existingPlayers, searchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (playMode === 'casual') {
      setErrorMsg('');
      onStart({
        playMode: 'casual',
        playerName: 'Pemain Santai',
        memoryDifficulty,
      });
      return;
    }

    if (nameMode === 'existing') {
      const chosen = existingPlayers.find((p) => p.name === selectedExistingName);
      if (!chosen) {
        setErrorMsg('Pilih salah satu nama pemain yang sudah tersimpan.');
        return;
      }
      setErrorMsg('');
      onStart({
        playMode: 'ranked',
        playerName: chosen.name,
        memoryDifficulty,
      });
      return;
    }

    if (!isValidPlayerNameInput(playerName)) {
      setErrorMsg('Masukkan nama 2–24 karakter (huruf, angka, spasi, titik, atau strip).');
      return;
    }

    if (duplicatePlayer) {
      setErrorMsg(
        `Nama "${duplicatePlayer.name}" sudah tersimpan. Gunakan nama berbeda atau pilih dari daftar Pemain Tersimpan.`,
      );
      return;
    }

    setErrorMsg('');
    onStart({
      playMode: 'ranked',
      playerName: playerName.trim().replace(/\s+/g, ' '),
      memoryDifficulty,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0E4656] p-5 sm:p-6 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#ff422c]">
              {game === 'memory' ? 'Persiapan Rune Rush' : "Persiapan Odin's Eye"}
            </p>
            <h2 id="setup-modal-title" className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
              Pilih Mode & Persiapan
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup jendela persiapan"
            className="rounded-lg p-2 text-white hover:bg-[#166479] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Play Mode Selector: Leaderboard vs Casual */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setPlayMode('ranked');
                setErrorMsg('');
              }}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-colors ${
                playMode === 'ranked'
                  ? 'border-[#ff422c] bg-[#ff422c]/15 text-white'
                  : 'border-white/15 bg-[#0A3642]/70 text-white hover:border-white/30'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Award className={`h-4 w-4 ${playMode === 'ranked' ? 'text-[#ff422c]' : 'text-slate-300'}`} />
                <span>Masuk Leaderboard</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Catat nama dan skor tertinggi ke papan peringkat kompetisi.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlayMode('casual');
                setErrorMsg('');
              }}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-colors ${
                playMode === 'casual'
                  ? 'border-[#ff422c] bg-[#ff422c]/15 text-white'
                  : 'border-white/15 bg-[#0A3642]/70 text-white hover:border-white/30'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Coffee className={`h-4 w-4 ${playMode === 'casual' ? 'text-[#ff422c]' : 'text-slate-300'}`} />
                <span>Main Biasa</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Bermain langsung tanpa input nama dan tanpa masuk ke leaderboard.
              </p>
            </button>
          </div>

          {/* Player Identity Section (Ranked Mode) */}
          {playMode === 'ranked' && (
            <div className="space-y-3 rounded-xl border border-white/15 bg-[#0A3642]/60 p-4">
              {existingPlayers.length > 0 && (
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#072933] p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setNameMode('new');
                      setErrorMsg('');
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      nameMode === 'new'
                        ? 'bg-[#ff422c] text-white'
                        : 'text-white/80 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Pemain Baru</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameMode('existing');
                      setErrorMsg('');
                      if (!selectedExistingName && existingPlayers[0]) {
                        setSelectedExistingName(existingPlayers[0].name);
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      nameMode === 'existing'
                        ? 'bg-[#ff422c] text-white'
                        : 'text-white/80 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Nama Tersimpan ({existingPlayers.length})</span>
                  </button>
                </div>
              )}

              {nameMode === 'new' ? (
                <div className="space-y-2">
                  <label htmlFor="player-name-input" className="block text-sm font-medium text-slate-200">
                    Nama Pemain Baru
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="player-name-input"
                      type="text"
                      maxLength={24}
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Masukkan nama unik (contoh: Raka Pratama)"
                      className={`w-full rounded-xl border bg-[#0A3642] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 min-h-[44px] ${
                        duplicatePlayer
                          ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400'
                          : 'border-white/20 focus:border-[#ff422c] focus:ring-[#ff422c]'
                      }`}
                      autoFocus
                    />
                  </div>

                  {duplicatePlayer && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-rose-200">
                        Nama <strong className="text-white">{duplicatePlayer.name}</strong> sudah ada di rekor pemain.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setNameMode('existing');
                          setSelectedExistingName(duplicatePlayer.name);
                          setSearchQuery('');
                          setErrorMsg('');
                        }}
                        className="rounded-md bg-[#ff422c] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#ff5b47] transition-colors"
                      >
                        Gunakan Rekor Ini
                      </button>
                    </div>
                  )}

                  {errorMsg && !duplicatePlayer && <p className="text-xs text-rose-400">{errorMsg}</p>}
                  {!duplicatePlayer && !errorMsg && existingPlayers.length > 0 && (
                    <p className="text-[11px] text-slate-300">
                      Nama pemain tidak boleh sama dengan rekor yang sudah tersimpan.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="existing-player-search" className="text-sm font-medium text-slate-200">
                      Pilih Pemain Tersimpan
                    </label>
                    <span className="text-[11px] text-slate-300">
                      {existingPlayers.length} rekor tersedia
                    </span>
                  </div>

                  {existingPlayers.length > 4 && (
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="existing-player-search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama pemain tersimpan..."
                        className="w-full rounded-lg border border-white/15 bg-[#0A3642] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-[#ff422c] focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                    {filteredExistingPlayers.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-300">
                        Tidak ada nama yang cocok dengan pencarian.
                      </p>
                    ) : (
                      filteredExistingPlayers.map((player) => {
                        const isSelected = selectedExistingName === player.name;
                        const relevantBest =
                          game === 'memory' ? player.bestMemoryScore : player.bestSpotDiffScore;
                        const fallbackBest = Math.max(player.bestMemoryScore, player.bestSpotDiffScore);

                        return (
                          <button
                            key={player.name}
                            type="button"
                            onClick={() => {
                              setSelectedExistingName(player.name);
                              setErrorMsg('');
                            }}
                            className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'border-[#ff422c] bg-[#ff422c]/15 text-white'
                                : 'border-white/10 bg-[#0A3642]/75 text-white hover:border-white/25'
                            }`}
                          >
                            <div className="min-w-0 flex items-center gap-2.5">
                              <div
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  isSelected
                                    ? 'border-[#ff422c] bg-[#ff422c] text-white'
                                    : 'border-white/25 bg-transparent'
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{player.name}</p>
                                <p className="text-[11px] text-slate-300">
                                  {player.gamesCount} kali tercatat
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-mono-num text-xs font-bold text-[#ff422c]">
                                {(relevantBest > 0 ? relevantBest : fallbackBest).toLocaleString('id-ID')} pts
                              </span>
                              <p className="text-[10px] text-slate-400">
                                {relevantBest > 0
                                  ? game === 'memory'
                                    ? 'Rekor Rune Rush'
                                    : "Rekor Odin's Eye"
                                  : 'Skor Terbaik'}
                              </p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
                </div>
              )}
            </div>
          )}

          {/* Game Specific Setup: Rune Rush Level Selector vs Odin's Eye Random Summary */}
          {game === 'memory' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
                  <Layers className="h-4 w-4 text-[#ff422c]" />
                  Pilih Tingkat Kesulitan
                </span>
                <span className="text-[11px] text-slate-300">Poin & waktu sesuai level</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DIFFICULTY_META.map((opt) => {
                  const active = memoryDifficulty === opt.id;
                  const levelSec = getRuneRushDurationSec(timerConfig, opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMemoryDifficulty(opt.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#ff422c] bg-[#ff422c]/15 text-white'
                          : 'border-white/15 bg-[#0A3642]/70 text-white hover:border-white/30'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{opt.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-300">{opt.grid}</p>
                      <div className="mt-2 pt-1.5 border-t border-white/10 space-y-0.5">
                        <p className="font-mono-num text-[11px] font-semibold text-[#ff422c]">
                          {formatCountdownLabel(levelSec)}
                        </p>
                        <p className="font-mono-num text-[11px] text-emerald-300">
                          {opt.pointsLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="rounded-lg border border-white/10 bg-[#0A3642]/65 px-3 py-2 text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-white">Cara hitung poin:</strong> Cocok +20/+25/+30 per pasang · Kombo beruntun +5 · Salah buka -5 (setelah 2 langkah) · Selesai: +1 poin per detik sisa + nilai akurasi (%).
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 px-4 py-3 flex items-start gap-3">
              <Shuffle className="h-4 w-4 text-[#ff422c] shrink-0 mt-0.5" />
              <div className="text-xs text-slate-200 leading-relaxed space-y-1">
                <div>
                  <strong className="text-white font-semibold">
                    1 Gambar Berurutan · Hitung Mundur {formatCountdownLabel(timerConfig.odinsEyeSec)}:
                  </strong>{' '}
                  Setiap pemain memainkan 1 gambar secara berurutan dari foto 1 sampai 10 hingga seluruh perbedaan ditemukan.
                </div>
                <p className="text-[11px] text-slate-300">
                  <strong className="text-white">Cara hitung poin:</strong> +20 per temuan · Salah ketuk -5 · Bantuan -15 · Selesai: +1 poin per detik sisa + bonus +50 jika tanpa salah &amp; bantuan.
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/15">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap min-h-[44px]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Play className="h-4 w-4 fill-white text-white" />
              Mulai Bermain
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
