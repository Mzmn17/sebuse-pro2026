import { useEffect, useRef, useState, type MouseEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { AttractMediaConfig } from '../types/game';
import { resolveAttractMediaSource } from '../utils/mediaStorage';

interface AttractLoopProps {
  onEnterMenu: () => void;
  mediaConfig: AttractMediaConfig;
  customVideoUrl: string | null;
  muted: boolean;
  onToggleMute: () => void;
}

export function AttractLoop({
  onEnterMenu,
  mediaConfig,
  customVideoUrl,
  muted,
  onToggleMute,
}: AttractLoopProps) {
  const mainVideoRef = useRef<HTMLVideoElement | null>(null);
  const resolved = resolveAttractMediaSource(mediaConfig, customVideoUrl);
  const [videoReady, setVideoReady] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const isVideoMuted = muted || autoplayBlocked;

  useEffect(() => {
    setVideoReady(false);
    setAutoplayBlocked(false);
  }, [resolved.src, resolved.mediaType]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button[data-sound-toggle="true"]')) return;
      onEnterMenu();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onEnterMenu]);

  useEffect(() => {
    if (resolved.mediaType !== 'video') return;
    const mainVideo = mainVideoRef.current;
    if (!mainVideo) return;

    let cancelled = false;

    const startPlayback = async () => {
      mainVideo.volume = 1;
      mainVideo.muted = muted;

      try {
        await mainVideo.play();
        if (!cancelled && !muted) {
          setAutoplayBlocked(false);
        }
      } catch {
        if (cancelled) return;
        // Browser autoplay policy blocked unmuted playback before first user gesture
        mainVideo.muted = true;
        setAutoplayBlocked(true);
        void mainVideo.play().catch(() => {});
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
    };
  }, [resolved.mediaType, resolved.src, muted]);

  const handleSoundToggleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const mainVideo = mainVideoRef.current;

    if (autoplayBlocked) {
      setAutoplayBlocked(false);
      if (muted) {
        onToggleMute();
      }
      if (mainVideo) {
        mainVideo.muted = false;
        mainVideo.volume = 1;
        void mainVideo.play().catch(() => {});
      }
      return;
    }

    onToggleMute();
  };

  const handleSoundToggleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    e.stopPropagation();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Sentuh atau tekan layar untuk masuk ke menu pilihan permainan"
      onClick={onEnterMenu}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEnterMenu();
        }
      }}
      className="relative h-dvh w-full overflow-hidden bg-[#115365] cursor-pointer select-none focus:outline-none"
    >
      {/* Blurred image backdrop for wide landscape pillarboxes (zero extra video bandwidth) */}
      <img
        src={resolved.posterSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="hidden landscape:block absolute inset-0 h-full w-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
      />

      {/* Instant first-frame / image display so screen never stays blank on slower devices */}
      <img
        src={resolved.posterSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 z-10 h-full w-full object-cover landscape:object-contain pointer-events-none"
      />

      {/* Single lightweight faststart continuous looping video with audio */}
      {resolved.mediaType === 'video' && (
        <>
          <video
            key={resolved.src}
            ref={mainVideoRef}
            src={resolved.src}
            poster={resolved.posterSrc}
            autoPlay
            loop
            muted={isVideoMuted}
            playsInline
            preload="auto"
            onLoadedData={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onEnded={(e) => {
              e.currentTarget.currentTime = 0;
              void e.currentTarget.play().catch(() => {});
            }}
            className={`relative z-20 h-full w-full object-cover landscape:object-contain transition-opacity duration-300 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <button
            type="button"
            data-sound-toggle="true"
            onClick={handleSoundToggleClick}
            onKeyDown={handleSoundToggleKeyDown}
            aria-label={isVideoMuted ? 'Aktifkan suara video' : 'Bisukan suara video'}
            title={isVideoMuted ? 'Aktifkan suara video' : 'Bisukan suara video'}
            className="absolute right-4 top-4 z-30 inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#0A3642]/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-white backdrop-blur-sm hover:bg-[#166479] transition-colors min-h-[40px]"
          >
            {isVideoMuted ? (
              <>
                <VolumeX className="h-4 w-4 text-[#ff422c]" />
                <span>{autoplayBlocked ? 'Aktifkan Suara' : 'Suara Mati'}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-emerald-300" />
                <span>Suara Aktif</span>
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
}
