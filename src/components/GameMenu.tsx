import { Play, Search, Layers, Trophy, Volume2, VolumeX, Film, ShieldCheck, Maximize2, Minimize2 } from 'lucide-react';
import type {
  GameKind,
  GameTimerConfig,
  MemoryLeaderboardEntry,
  SpotDiffLeaderboardEntry,
} from '../types/game';
import { formatCountdownLabel } from '../utils/timerStorage';

interface GameMenuProps {
  onSelectGame: (game: GameKind) => void;
  onOpenLeaderboard: (initialTab?: GameKind) => void;
  onOpenAdmin: () => void;
  onReturnToAttract: () => void;
  memoryLeaders: MemoryLeaderboardEntry[];
  spotDiffLeaders: SpotDiffLeaderboardEntry[];
  timerConfig: GameTimerConfig;
  muted: boolean;
  onToggleMute: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const MEMORY_COVER = '/src/assets/images/upsampled_img_15152849416516316563.jpg';
const SPOTDIFF_COVER = '/src/assets/images/upsampled_img_17949900920479127485.jpg';

export function GameMenu({
  onSelectGame,
  onOpenLeaderboard,
  onOpenAdmin,
  onReturnToAttract,
  memoryLeaders,
  spotDiffLeaders,
  timerConfig,
  muted,
  onToggleMute,
  isFullscreen,
  onToggleFullscreen,
}: GameMenuProps) {
  const topMemory = memoryLeaders[0];
  const topSpotDiff = spotDiffLeaders[0];

  return (
    <div className="h-dvh w-full overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y flex flex-col bg-[#115365] text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="shrink-0 border-b border-white/15 bg-[#0D4150]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 py-4">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={onReturnToAttract}
            className="font-display text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#ff422c] transition-colors"
          >
            Sebuse Pro - Focus Game
          </button>

          {/* Zone 2: Clean Text Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/85">
            <button
              type="button"
              onClick={() => onOpenLeaderboard('memory')}
              className="text-white hover:text-[#ff422c] transition-colors whitespace-nowrap shrink-0"
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-white hover:text-[#ff422c] transition-colors whitespace-nowrap shrink-0"
            >
              Menu Admin
            </button>
            <button
              type="button"
              onClick={onReturnToAttract}
              className="text-white hover:text-[#ff422c] transition-colors whitespace-nowrap shrink-0"
            >
              Layar Looping
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-white" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 shrink-0 flex-col justify-start md:justify-center px-4 sm:px-6 lg:px-8 py-4 sm:py-5 lg:py-6 gap-4 sm:gap-6">
        {/* Intro + Workspace Utility Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Pilih Permainan
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-200">
              Mainkan dengan nama pemain untuk masuk peringkat, atau pilih mode santai tanpa leaderboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onOpenLeaderboard('memory')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Trophy className="h-4 w-4 text-[#ff422c] shrink-0" />
              Papan Skor
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Aktifkan suara permainan' : 'Bisukan suara permainan'}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-slate-300" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#ff422c]" />
              )}
              <span>{muted ? 'Suara Mati' : 'Suara Aktif'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Tampilkan layar penuh'}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4 text-[#ff422c] shrink-0" />
              ) : (
                <Maximize2 className="h-4 w-4 text-[#ff422c] shrink-0" />
              )}
              <span>{isFullscreen ? 'Keluar Full Screen' : 'Full Screen'}</span>
            </button>

            <button
              type="button"
              onClick={onReturnToAttract}
              className="md:hidden inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3.5 py-2 text-xs font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Film className="h-4 w-4 text-[#ff422c]" />
              Video
            </button>
          </div>
        </div>

        {/* Dual Game Selection Grid */}
        <section
          aria-label="Daftar Permainan"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
        >
          {/* Card 1: Rune Rush */}
          <article className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0E4656] shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A3642]">
              <img
                src={MEMORY_COVER}
                alt="Ilustrasi kartu huruf Nordik Rune Rush"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E4656] via-transparent to-black/20" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 gap-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-300 mb-2">
                  <Layers className="h-3.5 w-3.5 text-[#ff422c] shrink-0" />
                  <span>Kartu Huruf Nordik</span>
                  <span aria-hidden="true">·</span>
                  <span>3 Tingkat Kesulitan</span>
                  <span aria-hidden="true">·</span>
                  <span>Hitung Mundur</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Rune Rush
                </h2>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                  Pilih tingkat Mudah, Sedang, atau Sulit dan cocokkan seluruh kartu huruf Nordik sebelum waktu hitung mundur habis.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
                <div className="text-xs sm:text-sm text-slate-300">
                  <span>Skor Tertinggi: </span>
                  <span className="font-mono-num font-bold text-white">
                    {topMemory ? `${topMemory.score.toLocaleString('id-ID')} (${topMemory.playerName})` : 'Belum ada'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => onOpenLeaderboard('memory')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Trophy className="h-4 w-4 text-[#ff422c]" />
                    Peringkat
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectGame('memory')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Play className="h-4 w-4 fill-white text-white" />
                    Mainkan
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* Card 2: Odin's Eye */}
          <article className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0E4656] shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A3642]">
              <img
                src={SPOTDIFF_COVER}
                alt="Ilustrasi kaca pembesar untuk permainan Odin's Eye"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E4656] via-transparent to-black/20" />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 gap-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-300 mb-2">
                  <Search className="h-3.5 w-3.5 text-[#ff422c] shrink-0" />
                  <span>Ketelitian Visual</span>
                  <span aria-hidden="true">·</span>
                  <span>1 Gambar Acak</span>
                  <span aria-hidden="true">·</span>
                  <span>Hitung Mundur {formatCountdownLabel(timerConfig.odinsEyeSec)}</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Odin&apos;s Eye
                </h2>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                  Temukan seluruh perbedaan pada satu gambar yang tampil acak bergantian untuk setiap pemain sebelum waktu habis.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
                <div className="text-xs sm:text-sm text-slate-300">
                  <span>Skor Tertinggi: </span>
                  <span className="font-mono-num font-bold text-white">
                    {topSpotDiff ? `${topSpotDiff.score.toLocaleString('id-ID')} (${topSpotDiff.playerName})` : 'Belum ada'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => onOpenLeaderboard('spot_diff')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Trophy className="h-4 w-4 text-[#ff422c]" />
                    Peringkat
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectGame('spot_diff')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    <Play className="h-4 w-4 fill-white text-white" />
                    Mainkan
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
