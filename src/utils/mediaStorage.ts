import type { User } from 'firebase/auth';
import type { AttractMediaConfig, AttractMediaPresetId } from '../types/game';

export const ADMIN_BOOTSTRAP_EMAIL = 'muhazman441@gmail.com';
export const VALID_ATTRACT_PRESETS: AttractMediaPresetId[] = [
  'sebuse_video_2',
  'sebuse_video_1',
  'viking_image',
  'arcade_image',
  'custom_image',
  'custom_video',
];

export function isVerifiedCloudAdmin(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified,
  );
}

const ATTRACT_CONFIG_STORAGE_KEY = 'sebuse_attract_media_config_v1';

const IDB_NAME = 'sebuse_media_store_v1';
const IDB_STORE = 'media_blobs';
const IDB_CUSTOM_VIDEO_KEY = 'custom_attract_video';

export interface AttractMediaPresetInfo {
  id: Exclude<AttractMediaPresetId, 'custom_image' | 'custom_video'>;
  label: string;
  description: string;
  mediaType: 'video' | 'image';
  src: string;
  posterSrc: string;
}

export const ATTRACT_MEDIA_PRESETS: AttractMediaPresetInfo[] = [
  {
    id: 'sebuse_video_2',
    label: 'Video Sebuse Pro Terbaru',
    description: 'Video looping terbaru Sebuse Pro 2026: Viking Challenge.',
    mediaType: 'video',
    src: '/assets/aistudio/Video_Looping_fungames_c937adda.mp4',
    posterSrc: '/assets/aistudio/sebuse_loop_fungames_poster.jpg',
  },
  {
    id: 'sebuse_video_1',
    label: 'Video Sebuse Pro Klasik',
    description: 'Alternatif video animasi arena Sebuse Pro.',
    mediaType: 'video',
    src: '/assets/aistudio/sebuse_loop_v1_fast.mp4',
    posterSrc: '/assets/aistudio/sebuse_loop_v1_poster.jpg',
  },
  {
    id: 'viking_image',
    label: 'Gambar Poster Viking',
    description: 'Gambar ilustrasi statis Viking beresolusi ringan.',
    mediaType: 'image',
    src: '/assets/aistudio/viking_poster.jpg',
    posterSrc: '/assets/aistudio/viking_poster.jpg',
  },
  {
    id: 'arcade_image',
    label: 'Gambar Meja Arcade',
    description: 'Gambar latar belakang meja permainan fokus.',
    mediaType: 'image',
    src: '/src/assets/images/attract_arcade_backdrop_1796627669438.jpg',
    posterSrc: '/src/assets/images/attract_arcade_backdrop_1796627669438.jpg',
  },
];

export const DEFAULT_ATTRACT_MEDIA_CONFIG: AttractMediaConfig = {
  mediaType: 'video',
  presetId: 'sebuse_video_2',
  customImageDataUrl: '',
  customVideoName: '',
  updatedAtMs: 0,
};

export function loadLocalAttractMediaConfig(): AttractMediaConfig {
  try {
    const raw = localStorage.getItem(ATTRACT_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_ATTRACT_MEDIA_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AttractMediaConfig>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_ATTRACT_MEDIA_CONFIG;

    const presetId = VALID_ATTRACT_PRESETS.includes(parsed.presetId as AttractMediaPresetId)
      ? (parsed.presetId as AttractMediaPresetId)
      : 'sebuse_video_2';
    const mediaType = parsed.mediaType === 'image' ? 'image' : 'video';

    return {
      mediaType,
      presetId,
      customImageDataUrl: typeof parsed.customImageDataUrl === 'string' ? parsed.customImageDataUrl : '',
      customVideoName: typeof parsed.customVideoName === 'string' ? parsed.customVideoName : '',
      updatedAtMs: typeof parsed.updatedAtMs === 'number' ? parsed.updatedAtMs : Date.now(),
    };
  } catch {
    return DEFAULT_ATTRACT_MEDIA_CONFIG;
  }
}

export function saveLocalAttractMediaConfig(config: AttractMediaConfig): void {
  try {
    localStorage.setItem(ATTRACT_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Gagal membuka penyimpanan media.'));
  });
}

export async function saveCustomAttractVideoBlob(file: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(file, IDB_CUSTOM_VIDEO_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Gagal menyimpan video ke perangkat.'));
    };
  });
}

export async function loadCustomAttractVideoBlob(): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_CUSTOM_VIDEO_KEY);
      req.onsuccess = () => {
        db.close();
        resolve(req.result instanceof Blob ? req.result : null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error || new Error('Gagal memuat video kustom.'));
      };
    });
  } catch {
    return null;
  }
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
      el.src = objectUrl;
    });

    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Kanvas browser tidak tersedia.');
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.85;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > 350000 && quality > 0.45) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > 390000) {
      throw new Error('Ukuran gambar terlalu besar setelah kompresi. Pilih gambar lain.');
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function resolveAttractMediaSource(
  config: AttractMediaConfig,
  customVideoUrl: string | null,
): { mediaType: 'video' | 'image'; src: string; posterSrc: string } {
  if (config.mediaType === 'image') {
    if (config.presetId === 'custom_image' && config.customImageDataUrl) {
      return {
        mediaType: 'image',
        src: config.customImageDataUrl,
        posterSrc: config.customImageDataUrl,
      };
    }
    const imgPreset = ATTRACT_MEDIA_PRESETS.find((p) => p.id === config.presetId && p.mediaType === 'image');
    if (imgPreset) {
      return {
        mediaType: 'image',
        src: imgPreset.src,
        posterSrc: imgPreset.posterSrc,
      };
    }
    return {
      mediaType: 'image',
      src: '/assets/aistudio/viking_poster.jpg',
      posterSrc: '/assets/aistudio/viking_poster.jpg',
    };
  }

  if (config.presetId === 'custom_video' && customVideoUrl) {
    return {
      mediaType: 'video',
      src: customVideoUrl,
      posterSrc: '/assets/aistudio/sebuse_loop_fungames_poster.jpg',
    };
  }

  const videoPreset = ATTRACT_MEDIA_PRESETS.find((p) => p.id === config.presetId && p.mediaType === 'video');
  if (videoPreset) {
    return {
      mediaType: 'video',
      src: videoPreset.src,
      posterSrc: videoPreset.posterSrc,
    };
  }

  return {
    mediaType: 'video',
    src: '/assets/aistudio/Video_Looping_fungames_c937adda.mp4',
    posterSrc: '/assets/aistudio/sebuse_loop_fungames_poster.jpg',
  };
}
