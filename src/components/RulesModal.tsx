import { useEffect } from 'react';
import { Award, BookOpen, Coffee, Layers, Play, Search, X } from 'lucide-react';
import type { GameTimerConfig } from '../types/game';
import { formatCountdownLabel } from '../utils/timerStorage';

interface RulesModalProps {
  timerConfig: GameTimerConfig;
  onClose: () => void;
}

export function RulesModal({ timerConfig, onClose }: RulesModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-2xl max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0D4150] text-slate-100 shadow-2xl"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-white/15 bg-[#0A3642]/75 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff422c]/15 text-[#ff422c]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="rules-modal-title"
                className="font-display text-base sm:text-lg font-bold text-white truncate"
              >
                Aturan Permainan
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Panduan singkat sebelum memilih permainan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan permainan"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#0D4150] text-slate-200 hover:bg-[#166479] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          {/* Play Mode Summary */}
          <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-3.5 sm:p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
              Mode Bermain (Semua Game)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px]">
              <div className="flex items-start gap-2.5 rounded-lg bg-[#0D4150]/85 border border-white/10 p-2.5">
                <Award className="h-4 w-4 text-[#ff422c] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Masuk Leaderboard: </span>
                  <span className="text-slate-300">
                    Isi nama pemain agar skor otomatis tercatat ke Papan Skor.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-[#0D4150]/85 border border-white/10 p-2.5">
                <Coffee className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">Mode Santai: </span>
                  <span className="text-slate-300">
                    Main langsung tanpa mencatat skor ke papan peringkat.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Per-Game Rules Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Rune Rush */}
            <section className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff422c]/15 text-[#ff422c]">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                    1. Rune Rush
                  </h3>
                  <p className="text-[11px] text-slate-300">Cocokkan Kartu Simbol</p>
                </div>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Cocokkan semua pasangan kartu sebelum waktu habis (
                    <strong className="text-white">Mudah</strong>{' '}
                    {formatCountdownLabel(timerConfig.runeRushEasySec)},{' '}
                    <strong className="text-white">Sedang</strong>{' '}
                    {formatCountdownLabel(timerConfig.runeRushMediumSec)},{' '}
                    <strong className="text-white">Sulit</strong>{' '}
                    {formatCountdownLabel(timerConfig.runeRushHardSec)}).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Poin dasar <strong className="text-white">120 / 180 / 250</strong> dengan bonus{' '}
                    <em>streak</em> hingga <strong className="text-white">3×</strong>. Salah cocok
                    setelah langkah ke-2 mengurangi <strong className="text-rose-300">-15 / -20 / -25</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Selesai sebelum waktu habis memberi <strong className="text-emerald-300">bonus sisa waktu &amp; akurasi</strong>.
                  </span>
                </li>
              </ul>
            </section>

            {/* Odin's Eye */}
            <section className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff422c]/15 text-[#ff422c]">
                  <Search className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                    2. Odin&apos;s Eye
                  </h3>
                  <p className="text-[11px] text-slate-300">Tebak Perbedaan Gambar</p>
                </div>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Tiap sesi memainkan <strong className="text-white">1 gambar</strong> acak berbeda
                    untuk setiap pemain (<strong className="text-white">7–8 perbedaan</strong>, batas{' '}
                    {formatCountdownLabel(timerConfig.odinsEyeSec)}).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Ketuk perbedaan bernilai <strong className="text-white">+250 poin</strong>{' '}
                    (+50 per <em>streak</em>). Salah ketuk <strong className="text-rose-300">-40 poin</strong> &amp;
                    mereset <em>streak</em>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#ff422c] shrink-0" />
                  <span>
                    Maks <strong className="text-white">2 Petunjuk</strong> (-100/petunjuk), plus{' '}
                    <strong className="text-emerald-300">bonus waktu &amp; ketelitian</strong> saat tuntas.
                  </span>
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex justify-end border-t border-white/15 bg-[#0A3642]/75 px-4 sm:px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#ff422c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ff5b47] transition-colors min-h-[42px]"
          >
            <Play className="h-4 w-4 fill-current" />
            Mengerti, Pilih Game
          </button>
        </div>
      </div>
    </div>
  );
}
