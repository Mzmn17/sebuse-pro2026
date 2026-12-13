import { useState } from 'react';
import { ArrowLeft, FileSpreadsheet, Layers, Maximize2, Minimize2, RotateCcw, Search, Trophy } from 'lucide-react';
import * as XLSX from 'xlsx';
import type { User } from 'firebase/auth';
import type {
  GameKind,
  MemoryLeaderboardEntry,
  SpotDiffLeaderboardEntry,
} from '../types/game';
import { MAX_SINGLE_STAGE_DIFFERENCES, SPOTDIFF_STAGES } from './SpotDiffScenes';

interface LeaderboardPanelProps {
  activeTab: GameKind;
  onChangeTab: (tab: GameKind) => void;
  memoryLeaders: MemoryLeaderboardEntry[];
  spotDiffLeaders: SpotDiffLeaderboardEntry[];
  user: User | null;
  onBackMenu: () => void;
  onResetLeaderboard: (
    game: GameKind,
  ) => Promise<{ deletedCount: number; skippedCount: number }>;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function LeaderboardPanel({
  activeTab,
  onChangeTab,
  memoryLeaders,
  spotDiffLeaders,
  user,
  onBackMenu,
  onResetLeaderboard,
  isFullscreen,
  onToggleFullscreen,
}: LeaderboardPanelProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const activeEntriesCount =
    activeTab === 'memory' ? memoryLeaders.length : spotDiffLeaders.length;
  const activeLabel = activeTab === 'memory' ? 'Rune Rush' : "Odin's Eye";

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleTabSwitch = (tab: GameKind) => {
    setConfirmingReset(false);
    setResetMessage(null);
    onChangeTab(tab);
  };

  const handleExportExcel = () => {
    if (!user || activeEntriesCount === 0) return;

    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      const isMemory = activeTab === 'memory';
      const rows = isMemory
        ? memoryLeaders.map((row, idx) => ({
            Peringkat: idx + 1,
            'Nama Pemain': row.playerName,
            Tingkat:
              row.difficulty === 'easy'
                ? 'Mudah'
                : row.difficulty === 'hard'
                  ? 'Sulit'
                  : 'Sedang',
            'Akurasi (%)': row.accuracy,
            Waktu: formatTime(row.durationSec),
            Skor: row.score,
            Tanggal: new Date(row.createdAtMs).toLocaleString('id-ID'),
          }))
        : spotDiffLeaders.map((row, idx) => ({
            Peringkat: idx + 1,
            'Nama Pemain': row.playerName,
            Adegan:
              row.foundCount > MAX_SINGLE_STAGE_DIFFERENCES
                ? '3 Gambar Acak'
                : SPOTDIFF_STAGES[row.stageId]?.title || row.stageId,
            Salah: row.mistakes,
            Waktu: formatTime(row.durationSec),
            Skor: row.score,
            Tanggal: new Date(row.createdAtMs).toLocaleString('id-ID'),
          }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const headers = Object.keys(rows[0] ?? {});
      worksheet['!cols'] = headers.map((header) => {
        const maxLen = Math.max(
          header.length,
          ...rows.map((r) => String(r[header as keyof typeof r] ?? '').length),
        );
        return { wch: Math.min(Math.max(maxLen + 3, 10), 40) };
      });

      const workbook = XLSX.utils.book_new();
      const sheetName = isMemory ? 'Peringkat Rune Rush' : "Peringkat Odin's Eye";
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      const fileName = isMemory
        ? `peringkat-rune-rush-${dateStr}.xlsx`
        : `peringkat-odins-eye-${dateStr}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      setResetMessage({
        type: 'success',
        text: `Daftar peringkat ${activeLabel} (${rows.length} pemain) berhasil diekspor ke Excel.`,
      });
    } catch (err) {
      setResetMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengekspor peringkat ke Excel.',
      });
    }
  };

  const handleConfirmReset = async () => {
    setResetBusy(true);
    setResetMessage(null);
    try {
      const res = await onResetLeaderboard(activeTab);
      setConfirmingReset(false);
      if (res.skippedCount > 0 && res.deletedCount === 0) {
        setResetMessage({
          type: 'error',
          text: 'Sebagian skor cloud milik pemain lain hanya dapat direset oleh Admin.',
        });
      } else if (res.skippedCount > 0) {
        setResetMessage({
          type: 'success',
          text: `${res.deletedCount} skor milik Anda dihapus (${res.skippedCount} skor pemain lain memerlukan akun Admin).`,
        });
      } else {
        setResetMessage({
          type: 'success',
          text: `Peringkat ${activeLabel} berhasil direset.`,
        });
      }
    } catch (err) {
      setConfirmingReset(false);
      setResetMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mereset peringkat.',
      });
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="h-dvh w-full overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y flex flex-col bg-[#115365] text-slate-100">
      <header className="shrink-0 border-b border-white/15 bg-[#0D4150]/95 px-4 sm:px-6 lg:px-8 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackMenu}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A3642]/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ArrowLeft className="h-4 w-4 text-white" />
            Menu Utama
          </button>

          <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
            Papan Skor
          </h1>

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
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 shrink-0 flex-col gap-5 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Segmented Game Selector & Reset Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#0A3642]/90 p-1 border border-white/15 self-start">
            <button
              type="button"
              onClick={() => handleTabSwitch('memory')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                activeTab === 'memory'
                  ? 'bg-[#ff422c] text-white'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              Rune Rush
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('spot_diff')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                activeTab === 'spot_diff'
                  ? 'bg-[#ff422c] text-white'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Search className="h-4 w-4" />
              Odin&apos;s Eye
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              disabled={!user || activeEntriesCount === 0 || resetBusy}
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-300" />
              Ekspor Excel
            </button>

            {!confirmingReset ? (
              <button
                type="button"
                disabled={!user || activeEntriesCount === 0 || resetBusy}
                onClick={() => {
                  setResetMessage(null);
                  setConfirmingReset(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Peringkat
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-400/40 bg-[#0A3642] px-3 py-1.5">
                <span className="text-xs text-rose-200 font-medium">
                  Hapus peringkat {activeLabel}?
                </span>
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={handleConfirmReset}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {resetBusy ? 'Menghapus...' : 'Ya, Reset'}
                </button>
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {resetMessage && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
              resetMessage.type === 'success'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {resetMessage.text}
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0E4656] shadow-lg">
          {!user ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center gap-3">
              <Trophy className="h-10 w-10 text-[#ff422c]/85" />
              <p className="text-base font-semibold text-white">Papan Peringkat Belum Tersedia</p>
              <p className="text-sm text-slate-300 max-w-md">
                Papan peringkat akan tampil setelah sesi administrator diaktifkan oleh pengelola acara.
              </p>
            </div>
          ) : activeTab === 'memory' ? (
            memoryLeaders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <Trophy className="h-10 w-10 text-slate-300/60 mb-3" />
                <p className="text-base font-semibold text-white">Belum Ada Skor Rune Rush</p>
                <p className="mt-1 text-sm text-slate-300 max-w-md">
                  Mainkan Rune Rush dengan mode Masuk Leaderboard untuk mencatatkan skor pertama Anda.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/15 bg-[#0A3642]/70 text-xs text-slate-300">
                    <tr>
                      <th className="px-4 sm:px-6 py-3.5 font-medium">Peringkat</th>
                      <th className="px-4 sm:px-6 py-3.5 font-medium">Pemain</th>
                      <th className="px-4 sm:px-6 py-3.5 font-medium">Tingkat</th>
                      <th className="px-4 sm:px-6 py-3.5 font-medium">Akurasi</th>
                      <th className="px-4 sm:px-6 py-3.5 font-medium">Waktu</th>
                      <th className="px-4 sm:px-6 py-3.5 font-medium text-right">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {memoryLeaders.map((row, idx) => (
                      <tr key={row.id} className="hover:bg-[#166479]/50 transition-colors">
                        <td className="px-4 sm:px-6 py-3.5 font-mono-num font-bold text-[#ff422c]">
                          #{idx + 1}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 font-medium text-white">
                          {row.playerName}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 text-slate-200">
                          {row.difficulty === 'easy'
                            ? 'Mudah'
                            : row.difficulty === 'hard'
                              ? 'Sulit'
                              : 'Sedang'}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 font-mono-num text-slate-200">
                          {row.accuracy}%
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 font-mono-num text-slate-200">
                          {formatTime(row.durationSec)}
                        </td>
                        <td className="px-4 sm:px-6 py-3.5 text-right font-mono-num font-bold text-emerald-300">
                          {row.score.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : spotDiffLeaders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <Trophy className="h-10 w-10 text-slate-300/60 mb-3" />
              <p className="text-base font-semibold text-white">Belum Ada Skor Odin&apos;s Eye</p>
              <p className="mt-1 text-sm text-slate-300 max-w-md">
                Selesaikan Odin&apos;s Eye dengan mode Masuk Leaderboard untuk mencatatkan skor Anda.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/15 bg-[#0A3642]/70 text-xs text-slate-300">
                  <tr>
                    <th className="px-4 sm:px-6 py-3.5 font-medium">Peringkat</th>
                    <th className="px-4 sm:px-6 py-3.5 font-medium">Pemain</th>
                    <th className="px-4 sm:px-6 py-3.5 font-medium">Adegan</th>
                    <th className="px-4 sm:px-6 py-3.5 font-medium">Salah</th>
                    <th className="px-4 sm:px-6 py-3.5 font-medium">Waktu</th>
                    <th className="px-4 sm:px-6 py-3.5 font-medium text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {spotDiffLeaders.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-[#166479]/50 transition-colors">
                      <td className="px-4 sm:px-6 py-3.5 font-mono-num font-bold text-[#ff422c]">
                        #{idx + 1}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 font-medium text-white">
                        {row.playerName}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 text-slate-300">
                        {row.foundCount > MAX_SINGLE_STAGE_DIFFERENCES
                          ? '3 Gambar Acak'
                          : SPOTDIFF_STAGES[row.stageId]?.title || row.stageId}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 font-mono-num text-slate-300">
                        {row.mistakes}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 font-mono-num text-slate-300">
                        {formatTime(row.durationSec)}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 text-right font-mono-num font-bold text-[#ff422c]">
                        {row.score.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
