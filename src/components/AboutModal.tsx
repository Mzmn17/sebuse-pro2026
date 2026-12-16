import { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw, X } from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
}

const SEBUSE_LOGO_SRC = '/favicon.ico';
const PERTAMINA_LOGO_SRC = '/assets/aistudio/Logo-Pertamina-resize-2-1_399de72a.webp';
const RJK_EVENTS_LOGO_SRC = '/assets/aistudio/21373613_508103666211404_9103181379985735680_a_f36ab543.jpg';

const PRODUCTION_CREDITS = [
  { role: 'Kolaborasi Utama', entity: 'Pertamina × RJK Events' },
  { role: 'Kegiatan Resmi', entity: 'Sebuse Pro 2026 — The Reborn of the Fit' },
  { role: 'Platform Interaktif', entity: 'Sebuse Pro - Focus Game' },
  { role: 'Permainan 01', entity: 'Rune Rush (Kartu Huruf Nordik)' },
  { role: 'Permainan 02', entity: "Odin's Eye (10 Skenario Ketelitian Visual)" },
  { role: 'Sistem Peringkat', entity: 'Papan Skor Real-Time & Rekap Kompetisi' },
];

function CreditsContentBlock({ blockKey }: { blockKey: 'primary' | 'loop' }) {
  const isDuplicate = blockKey === 'loop';

  return (
    <div
      aria-hidden={isDuplicate}
      className="mx-auto flex w-full max-w-xl flex-col items-center px-6 pt-10 pb-20 text-center"
    >
      {/* Opening Crest & Title */}
      <div className="flex flex-col items-center">
        <div className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
          <img
            src={SEBUSE_LOGO_SRC}
            alt={isDuplicate ? '' : 'Logo Sebuse Pro 2026'}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
          />
        </div>

        {/*<p className="mt-5 text-xs font-medium tracking-[0.28em] uppercase text-[#ff6f5d]">
          Pertamina × RJK Events Mempersembahkan
        </p> */} 

        <h3 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
          Sebuse Pro 2026
        </h3>
        <p className="mt-1 text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-slate-300">
          The Reborn of the Fit · Focus Game
        </p>

        <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-slate-300">
          Dari kolaborasi antara <strong className="text-white">Pertamina</strong> dan{' '}
          <strong className="text-white">RJK Events</strong>, kegiatan{' '}
          <strong className="text-white">Sebuse Pro 2026</strong> menghadirkan arena permainan
          interaktif untuk melatih daya ingat, ketelitian visual, dan semangat sportivitas bersama.
        </p>
      </div>

      <div className="my-10 h-px w-32 bg-white/15" />

      {/* Featured Games Section */}
      <div className="w-full space-y-6">
        <p className="text-xs font-semibold tracking-[0.25em] uppercase text-slate-400">
          Rangkaian Tantangan Permainan
        </p>

        <div className="space-y-5">
          <div>
            <h4 className="font-display text-lg sm:text-xl font-bold tracking-wide text-white">
              Rune Rush
            </h4>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-300 max-w-md mx-auto">
              Permainan mencocokkan pasangan kartu simbol Nordik pada tingkat Mudah, Sedang, dan Sulit
              dengan hitungan akurasi serta sisa waktu tercepat.
            </p>
          </div>

          <div>
            <h4 className="font-display text-lg sm:text-xl font-bold tracking-wide text-white">
              Odin&apos;s Eye
            </h4>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-300 max-w-md mx-auto">
              Permainan mencari 15 perbedaan detail pada 10 ilustrasi dunia energi dan infrastruktur
              Pertamina yang tampil berurutan dari skenario pertama hingga kesepuluh.
            </p>
          </div>
        </div>
      </div>

      <div className="my-10 h-px w-32 bg-white/15" />

      {/* Classic Two-Column Film End Credits */}
      <div className="w-full space-y-5">
        <p className="text-xs font-semibold tracking-[0.25em] uppercase text-slate-400">
          Kredit Produksi &amp; Kolaborasi
        </p>

        <dl className="mx-auto w-full max-w-lg space-y-3 text-xs sm:text-sm">
          {PRODUCTION_CREDITS.map((item) => (
            <div
              key={`${blockKey}-${item.role}`}
              className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr] items-baseline gap-1 sm:gap-5"
            >
              <dt className="text-slate-400 sm:text-right font-medium">
                {item.role}
              </dt>
              <dd className="text-white sm:text-left font-semibold">
                {item.entity}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="my-10 h-px w-32 bg-white/15" />

      {/* Collaboration Flow Lockup: Pertamina x RJK Events -> Sebuse Pro 2026 */}
      <div className="flex flex-col items-center">
        <p className="text-xs font-medium tracking-[0.25em] uppercase text-slate-400">
          Kolaborasi Bersama
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          {/* Pertamina */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white p-3 shadow-lg">
              <img
                src={PERTAMINA_LOGO_SRC}
                alt={isDuplicate ? '' : 'Logo Pertamina'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
              Pertamina
            </span>
          </div>

          <span className="text-lg font-light text-slate-400 pb-5" aria-hidden="true">
            ×
          </span>

          {/* RJK Events */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white shadow-lg">
              <img
                src={RJK_EVENTS_LOGO_SRC}
                alt={isDuplicate ? '' : 'Logo RJK Events'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
              RJK Events
            </span>
          </div>

          <span className="text-lg font-light text-[#ff6f5d] pb-5" aria-hidden="true">
            →
          </span>

          {/* Sebuse Pro 2026 */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border border-white/20 bg-[#092732] p-2 shadow-lg">
              <img
                src={SEBUSE_LOGO_SRC}
                alt={isDuplicate ? '' : 'Emblem Sebuse Pro 2026'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
              Sebuse Pro 2026
            </span>
          </div>
        </div>

        <p className="mt-7 font-display text-lg sm:text-xl font-bold tracking-wide text-white">
          Terima Kasih Telah Bermain
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Pertamina × RJK Events · Sebuse Pro 2026
        </p>
      </div>
    </div>
  );
}

const AUTO_SCROLL_PX_PER_SEC = 48;

export function AboutModal({ onClose }: AboutModalProps) {
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const primaryBlockRef = useRef<HTMLDivElement | null>(null);
  const scrollPosRef = useRef(0);
  const lastProgrammaticScrollRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    scrollPosRef.current = 0;
    lastProgrammaticScrollRef.current = 0;
    container.scrollTop = 0;
  }, []);

  useEffect(() => {
    if (isPaused) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const container = scrollContainerRef.current;
      if (container) {
        const dtSec = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;

        const loopHeight =
          primaryBlockRef.current?.offsetHeight || Math.floor(container.scrollHeight / 2);

        scrollPosRef.current += dtSec * AUTO_SCROLL_PX_PER_SEC;
        if (loopHeight > 0 && scrollPosRef.current >= loopHeight) {
          scrollPosRef.current -= loopHeight;
        }

        container.scrollTop = scrollPosRef.current;
        lastProgrammaticScrollRef.current = container.scrollTop;
      } else {
        lastTime = now;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused]);

  const handleContainerScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (Math.abs(container.scrollTop - lastProgrammaticScrollRef.current) > 2) {
      scrollPosRef.current = container.scrollTop;
      lastProgrammaticScrollRef.current = container.scrollTop;
    }
  };

  const handleReplay = () => {
    const container = scrollContainerRef.current;
    scrollPosRef.current = 0;
    lastProgrammaticScrollRef.current = 0;
    if (container) {
      container.scrollTop = 0;
    }
    setIsPaused(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-credits-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[min(88dvh,760px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#04141A] text-slate-100 shadow-2xl"
      >
        {/* Minimal Cinema Theater Header */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#051B23]/95 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Film className="h-4 w-4 shrink-0 text-[#ff422c]" />
            <h2
              id="about-credits-title"
              className="font-display text-sm sm:text-base font-bold text-white truncate"
            >
              About &amp; Credits
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Lanjutkan guliran kredit' : 'Jeda guliran kredit'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A2C38] px-3 py-2 text-xs font-medium text-white hover:bg-[#13485B] transition-colors whitespace-nowrap min-h-[40px]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current text-[#ff422c]" />
                  <span>Putar</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#ff422c]" />
                  <span>Jeda</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Putar ulang kredit dari awal"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A2C38] px-3 py-2 text-xs font-medium text-white hover:bg-[#13485B] transition-colors whitespace-nowrap min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-300" />
              <span className="hidden sm:inline">Ulang</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup halaman about"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#0A2C38] text-slate-200 hover:bg-[#ff422c] hover:border-[#ff422c] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Cinema End-Credits Viewport with Top & Bottom Vignette Scrims */}
        <div className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_center,_#0A2B36_0%,_#04141A_72%,_#020A0E_100%)]">
          {/* Top Cinema Fade Mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-[#04141A] via-[#04141A]/80 to-transparent"
          />

          {/* Auto-Scrolling Credits Container (also supports wheel/touch scroll) */}
          <div
            ref={scrollContainerRef}
            onScroll={handleContainerScroll}
            onClick={() => setIsPaused((prev) => !prev)}
            title={isPaused ? 'Klik untuk melanjutkan kredit' : 'Klik untuk menjeda kredit'}
            className="h-full w-full overflow-y-auto overscroll-contain cursor-pointer select-none"
          >
            <div ref={primaryBlockRef}>
              <CreditsContentBlock blockKey="primary" />
            </div>
            <CreditsContentBlock blockKey="loop" />
          </div>

          {/* Bottom Cinema Fade Mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#04141A] via-[#04141A]/80 to-transparent"
          />
        </div>

        {/* Quiet Cinema Footer */}
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#051B23]/95 px-4 sm:px-6 py-2.5 text-xs text-slate-400">
          <span>
            {isPaused ? 'Kredit dijeda · Klik layar atau tekan Putar untuk melanjutkan' : 'Klik layar kredit untuk jeda · Esc untuk menutup'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-white hover:text-[#ff422c] transition-colors whitespace-nowrap px-2 py-1"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
}
