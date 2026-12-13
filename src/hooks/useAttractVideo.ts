import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { AttractMediaConfig } from '../types/game';
import { saveAttractMediaConfig } from '../firebase/leaderboardService';
import {
  loadCustomAttractVideoBlob,
  loadLocalAttractMediaConfig,
  saveCustomAttractVideoBlob,
} from '../utils/mediaStorage';

export function useAttractVideo(user: User | null, markActivity: () => void) {
  const [mediaConfig, setMediaConfig] = useState<AttractMediaConfig>(() =>
    loadLocalAttractMediaConfig(),
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const customVideoUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadCustomAttractVideoBlob().then((blob) => {
      if (cancelled || !blob) return;
      const url = URL.createObjectURL(blob);
      customVideoUrlRef.current = url;
      setCustomVideoUrl(url);
    });
    return () => {
      cancelled = true;
      if (customVideoUrlRef.current) {
        URL.revokeObjectURL(customVideoUrlRef.current);
        customVideoUrlRef.current = null;
      }
    };
  }, []);

  const saveMediaConfig = useCallback(
    async (next: AttractMediaConfig) => {
      markActivity();
      setMediaConfig(next);
      return saveAttractMediaConfig(next, user);
    },
    [markActivity, user],
  );

  const uploadCustomVideo = useCallback(
    async (file: File) => {
      markActivity();
      await saveCustomAttractVideoBlob(file);
      if (customVideoUrlRef.current) {
        URL.revokeObjectURL(customVideoUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      customVideoUrlRef.current = nextUrl;
      setCustomVideoUrl(nextUrl);

      const nextConfig: AttractMediaConfig = {
        mediaType: 'video',
        presetId: 'custom_video',
        customImageDataUrl: '',
        customVideoName: file.name.slice(0, 60),
        updatedAtMs: Date.now(),
      };
      setMediaConfig(nextConfig);
      await saveAttractMediaConfig(nextConfig, user);
    },
    [markActivity, user],
  );

  return {
    mediaConfig,
    setMediaConfig,
    customVideoUrl,
    saveMediaConfig,
    uploadCustomVideo,
  };
}
