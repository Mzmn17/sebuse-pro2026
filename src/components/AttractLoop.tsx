import { useEffect, useRef, useState } from 'react';
import type { AttractMediaConfig } from '../types/game';
import { resolveAttractMediaSource } from '../utils/mediaStorage';

interface AttractLoopProps {
  onEnterMenu: () => void;
  mediaConfig: AttractMediaConfig;
  customVideoUrl: string | null;
}

export function AttractLoop({
  onEnterMenu,
  mediaConfig,
  customVideoUrl,
}: AttractLoopProps) {
  const mainVideoRef = useRef<HTMLVideoElement | null>(null);
  const resolved = resolveAttractMediaSource(mediaConfig, customVideoUrl);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    setVideoReady(false);
  }, [resolved.src, resolved.mediaType]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return;
      onEnterMenu();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onEnterMenu]);

  useEffect(() => {
    if (resolved.mediaType !== 'video') return;
    const mainVideo = mainVideoRef.current;
    if (mainVideo) {
      mainVideo.muted = true;
      void mainVideo.play().catch(() => {});
    }
  }, [resolved.mediaType, resolved.src]);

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

      {/* Single lightweight faststart continuous looping video */}
      {resolved.mediaType === 'video' && (
        <video
          key={resolved.src}
          ref={mainVideoRef}
          src={resolved.src}
          poster={resolved.posterSrc}
          autoPlay
          loop
          muted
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
      )}
    </div>
  );
}
