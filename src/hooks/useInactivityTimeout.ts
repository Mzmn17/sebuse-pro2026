import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppView } from '../types/game';

const TIMEOUT_STORAGE_KEY = 'lumina_arcade_idle_timeout_v1';

interface UseInactivityTimeoutOptions {
  view: AppView;
  onTimeout: () => void;
}

export function useInactivityTimeout({ view, onTimeout }: UseInactivityTimeoutOptions) {
  const [inactivityTimeoutSec, setInactivityTimeoutSec] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(TIMEOUT_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 15 ? saved : 45;
    } catch {
      return 45;
    }
  });
  const [idleRemainingWarning, setIdleRemainingWarning] = useState<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    setIdleRemainingWarning(null);
  }, []);

  const changeInactivityTimeout = useCallback(
    (sec: number) => {
      markActivity();
      setInactivityTimeoutSec(sec);
      try {
        localStorage.setItem(TIMEOUT_STORAGE_KEY, String(sec));
      } catch {
        // Ignore storage error
      }
    },
    [markActivity],
  );

  useEffect(() => {
    if (view === 'ATTRACT') {
      setIdleRemainingWarning(null);
      return;
    }

    lastActivityRef.current = Date.now();

    const handleInteraction = () => {
      lastActivityRef.current = Date.now();
      setIdleRemainingWarning(null);
    };

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'pointermove',
      'keydown',
      'touchstart',
      'wheel',
      'scroll',
    ];
    for (const ev of events) {
      window.addEventListener(ev, handleInteraction, { passive: true });
    }

    const interval = window.setInterval(() => {
      const idleSec = (Date.now() - lastActivityRef.current) / 1000;
      const remaining = Math.ceil(inactivityTimeoutSec - idleSec);
      if (remaining <= 0) {
        setIdleRemainingWarning(null);
        onTimeoutRef.current();
      } else if (remaining <= 5) {
        setIdleRemainingWarning(remaining);
      } else {
        setIdleRemainingWarning(null);
      }
    }, 500);

    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, handleInteraction);
      }
      window.clearInterval(interval);
    };
  }, [inactivityTimeoutSec, view]);

  return {
    inactivityTimeoutSec,
    idleRemainingWarning,
    markActivity,
    changeInactivityTimeout,
  };
}
