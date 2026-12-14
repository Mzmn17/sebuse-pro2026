import { useState } from 'react';
import type { SpotDiffStageId } from '../types/game';

export interface DifferenceTarget {
  id: string;
  label: string;
  cx: number;
  cy: number;
  r: number;
}

export interface SpotDiffStageMeta {
  id: SpotDiffStageId;
  title: string;
  subtitle: string;
  viewWidth: number;
  viewHeight: number;
  aspectClass: string;
  panelWidthClass: string;
  differences: DifferenceTarget[];
}

export const SPOTDIFF_STAGES: Record<SpotDiffStageId, SpotDiffStageMeta> = {
  cafe: {
    id: 'cafe',
    title: 'SPBU Pertamina',
    subtitle: 'Temukan 8 perbedaan di SPBU Pertamina bersama maskot Viking.',
    viewWidth: 2304,
    viewHeight: 1728,
    aspectClass: 'aspect-[4/3]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*4/3))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*4/3))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*4/3))]',
    differences: [
      { id: 'helmet_horn', label: 'Tanduk Helm Kiri Maskot', cx: 842, cy: 948, r: 90 },
      { id: 'bandana', label: 'Bandana Merah Helm', cx: 1225, cy: 1135, r: 95 },
      { id: 'thumb_color', label: 'Warna Jempol Maskot', cx: 615, cy: 1200, r: 90 },
      { id: 'shield_text', label: 'Tulisan Perisai Viking', cx: 1260, cy: 1488, r: 95 },
      { id: 'traffic_cone', label: 'Kerucut Lalu Lintas Kiri', cx: 178, cy: 1135, r: 85 },
      { id: 'tank_text', label: 'Tulisan Truk Tangki', cx: 1645, cy: 993, r: 115 },
      { id: 'dispenser_num1', label: 'Nomor Dispenser Pompa 1', cx: 649, cy: 743, r: 90 },
      { id: 'dispenser_num2', label: 'Nomor Dispenser Pompa 2', cx: 985, cy: 845, r: 70 },
    ],
  },
  conservatory: {
    id: 'conservatory',
    title: 'SPBU Pesisir Pantai',
    subtitle: 'Temukan 7 perbedaan di SPBU Pertamina berlatar teluk dan pantai.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'lighthouse', label: 'Mercusuar di Tebing Kiri', cx: 810, cy: 298, r: 120 },
      { id: 'seagulls', label: 'Kawanan Burung Camar', cx: 1665, cy: 255, r: 130 },
      { id: 'tanker_ship', label: 'Kapal Tanker di Laut', cx: 1715, cy: 560, r: 170 },
      { id: 'rooftop_flag', label: 'Bendera Merah Putih Atap', cx: 794, cy: 625, r: 90 },
      { id: 'fishing_boat', label: 'Perahu Nelayan di Dermaga', cx: 1960, cy: 840, r: 180 },
      { id: 'pickup_color', label: 'Warna Mobil Pikap Buah', cx: 366, cy: 1236, r: 175 },
      { id: 'roadside_dog', label: 'Anjing di Pinggir Jalan', cx: 2360, cy: 1340, r: 115 },
    ],
  },
  observatory: {
    id: 'observatory',
    title: 'SPBU Kebun Teh',
    subtitle: 'Temukan 7 perbedaan di SPBU Pertamina berlatar kebun teh saat senja.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'hot_air_balloon', label: 'Balon Udara di Langit', cx: 1750, cy: 262, r: 130 },
      { id: 'tea_hut', label: 'Gubuk Kayu di Kebun Teh', cx: 1036, cy: 582, r: 125 },
      { id: 'tanker_truck', label: 'Truk Tangki Pertamina', cx: 726, cy: 1098, r: 195 },
      { id: 'bench_cat', label: 'Kucing di Bangku Kayu', cx: 1052, cy: 1226, r: 95 },
      { id: 'indonesian_flag', label: 'Bendera Merah Putih', cx: 1815, cy: 730, r: 120 },
      { id: 'road_motorcycle', label: 'Pengendara Motor di Jalan', cx: 2045, cy: 1215, r: 125 },
      { id: 'street_lamp', label: 'Lampu Jalan Klasik Kanan', cx: 2400, cy: 1000, r: 180 },
    ],
  },
  spbu_sawah: {
    id: 'spbu_sawah',
    title: 'SPBU Pedesaan',
    subtitle: 'Temukan 10 perbedaan di SPBU Pertamina berlatar gunung dan sawah.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'volcano_smoke', label: 'Asap Kawah Gunung', cx: 965, cy: 145, r: 155 },
      { id: 'sky_birds', label: 'Kawanan Burung di Langit', cx: 520, cy: 278, r: 125 },
      { id: 'solar_panels', label: 'Panel Surya Atap SPBU', cx: 1010, cy: 884, r: 175 },
      { id: 'roof_cat', label: 'Kucing di Atap Warung', cx: 380, cy: 1164, r: 100 },
      { id: 'indonesian_flag', label: 'Bendera Merah Putih', cx: 654, cy: 1234, r: 95 },
      { id: 'tanker_truck', label: 'Truk Tangki Pertamina', cx: 1375, cy: 1145, r: 155 },
      { id: 'road_motorcycle', label: 'Motor di Jalan Raya', cx: 1620, cy: 1365, r: 90 },
      { id: 'wall_banner', label: 'Spanduk Merah Putih di Tembok', cx: 1798, cy: 1092, r: 75 },
    ],
  },
  spbu_kincir: {
    id: 'spbu_kincir',
    title: 'SPBU Kincir Angin',
    subtitle: 'Temukan 7 perbedaan di SPBU ramah lingkungan berlatar gunung dan sawah.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'sky_birds', label: 'Kawanan Burung di Langit', cx: 1352, cy: 240, r: 120 },
      { id: 'hot_air_balloon', label: 'Balon Udara di Langit', cx: 1648, cy: 202, r: 130 },
      { id: 'wind_turbine', label: 'Kincir Angin Atap SPBU', cx: 1064, cy: 464, r: 170 },
      { id: 'tanker_truck', label: 'Truk Tangki Pertamina', cx: 588, cy: 1024, r: 195 },
      { id: 'indonesian_flag', label: 'Bendera Merah Putih', cx: 1704, cy: 990, r: 165 },
      { id: 'road_motorcycle', label: 'Pengendara Motor di Jalan', cx: 2108, cy: 1298, r: 120 },
      { id: 'bench_cat', label: 'Kucing di Bangku Taman', cx: 2380, cy: 1342, r: 85 },
    ],
  },
  spbu_dermaga: {
    id: 'spbu_dermaga',
    title: 'SPBU Dermaga Nelayan',
    subtitle: 'Temukan 7 perbedaan di SPBU dermaga nelayan saat senja.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'seabirds', label: 'Kawanan Burung di Langit', cx: 2245, cy: 295, r: 165 },
      { id: 'ship_flag', label: 'Bendera Merah Putih Kapal Layar', cx: 1570, cy: 464, r: 90 },
      { id: 'tanker_truck', label: 'Truk Tangki Pertamina', cx: 1428, cy: 840, r: 180 },
      { id: 'pier_lantern', label: 'Tiang Lentera Dermaga', cx: 2292, cy: 810, r: 125 },
      { id: 'outrigger_boat', label: 'Perahu Cadik di Dermaga', cx: 2292, cy: 1210, r: 215 },
      { id: 'crate_cat', label: 'Kucing di Atas Peti Kayu', cx: 1450, cy: 1166, r: 85 },
      { id: 'becak', label: 'Becak di Depan Warung', cx: 222, cy: 1272, r: 175 },
    ],
  },
  spbu_jembatan: {
    id: 'spbu_jembatan',
    title: 'SPBU Jembatan Bambu',
    subtitle: 'Temukan 7 perbedaan di SPBU Desa Sukamaju dan jembatan bambu.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'volcano_smoke', label: 'Asap Kawah Gunung', cx: 1995, cy: 78, r: 145 },
      { id: 'sky_birds', label: 'Kawanan Burung di Langit', cx: 1235, cy: 248, r: 165 },
      { id: 'hanging_lamp', label: 'Lampu Jalan Gantung', cx: 1850, cy: 604, r: 120 },
      { id: 'tanker_truck', label: 'Truk Tangki Pertamina', cx: 1280, cy: 808, r: 155 },
      { id: 'indonesian_flag', label: 'Bendera Merah Putih', cx: 1055, cy: 965, r: 95 },
      { id: 'bridge_cat', label: 'Kucing di Pagar Jembatan', cx: 820, cy: 1088, r: 105 },
      { id: 'basket_scooter', label: 'Pengendara Motor Keranjang', cx: 1855, cy: 948, r: 165 },
    ],
  },
};

export const STAGE_ORDER: SpotDiffStageId[] = [
  'cafe',
  'conservatory',
  'observatory',
  'spbu_sawah',
  'spbu_kincir',
  'spbu_dermaga',
  'spbu_jembatan',
];

export const TOTAL_SPOTDIFF_DIFFERENCES = STAGE_ORDER.reduce(
  (sum, id) => sum + SPOTDIFF_STAGES[id].differences.length,
  0,
);

export const MAX_SINGLE_STAGE_DIFFERENCES = Math.max(
  ...STAGE_ORDER.map((id) => SPOTDIFF_STAGES[id].differences.length),
);

export const STAGE_IMAGE_PAIRS: Record<
  SpotDiffStageId,
  { original: string; modified: string }
> = {
  cafe: {
    original: '/assets/games/odins-eye/cafe_orig.webp',
    modified: '/assets/games/odins-eye/cafe_mod.webp',
  },
  conservatory: {
    original: '/assets/games/odins-eye/conservatory_orig.webp',
    modified: '/assets/games/odins-eye/conservatory_mod.webp',
  },
  observatory: {
    original: '/assets/games/odins-eye/observatory_orig.webp',
    modified: '/assets/games/odins-eye/observatory_mod.webp',
  },
  spbu_sawah: {
    original: '/assets/games/odins-eye/spbu_sawah_orig.webp',
    modified: '/assets/games/odins-eye/spbu_sawah_mod.webp',
  },
  spbu_kincir: {
    original: '/assets/games/odins-eye/spbu_kincir_orig.webp',
    modified: '/assets/games/odins-eye/spbu_kincir_mod.webp',
  },
  spbu_dermaga: {
    original: '/assets/games/odins-eye/spbu_dermaga_orig.webp',
    modified: '/assets/games/odins-eye/spbu_dermaga_mod.webp',
  },
  spbu_jembatan: {
    original: '/assets/games/odins-eye/spbu_jembatan_orig.webp',
    modified: '/assets/games/odins-eye/spbu_jembatan_mod.webp',
  },
};

const STAGE_ROTATION_STORAGE_KEY = 'sebuse_odins_eye_stage_rotation_v1';

interface StoredStageRotation {
  queue: SpotDiffStageId[];
  lastStageId?: SpotDiffStageId;
}

let memoryRotationFallback: StoredStageRotation = { queue: [] };

function shuffleStageIds(excludeFirst?: SpotDiffStageId): SpotDiffStageId[] {
  const copy = [...STAGE_ORDER];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (excludeFirst && copy.length > 1 && copy[0] === excludeFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    const tmp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = tmp;
  }
  return copy;
}

function readRotationState(): StoredStageRotation {
  let state: StoredStageRotation = memoryRotationFallback;
  try {
    const raw = localStorage.getItem(STAGE_ROTATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredStageRotation>;
      if (parsed && Array.isArray(parsed.queue)) {
        const validQueue = parsed.queue.filter((id): id is SpotDiffStageId =>
          STAGE_ORDER.includes(id),
        );
        const validLast =
          parsed.lastStageId && STAGE_ORDER.includes(parsed.lastStageId)
            ? parsed.lastStageId
            : undefined;
        state = { queue: validQueue, lastStageId: validLast };
      }
    }
  } catch {
    // Ignore storage read error
  }
  return state;
}

function writeRotationState(nextState: StoredStageRotation): void {
  memoryRotationFallback = nextState;
  try {
    localStorage.setItem(STAGE_ROTATION_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write error
  }
}

export function peekNextSpotDiffStage(): SpotDiffStageId {
  const state = readRotationState();
  let queue = [...state.queue];
  if (queue.length === 0) {
    queue = shuffleStageIds(state.lastStageId);
    writeRotationState({ queue, lastStageId: state.lastStageId });
  } else if (queue[0] === state.lastStageId && queue.length > 1) {
    const first = queue[0];
    queue[0] = queue[1];
    queue[1] = first;
    writeRotationState({ queue, lastStageId: state.lastStageId });
  }
  return queue[0];
}

export function pickNextSpotDiffStage(): SpotDiffStageId {
  const state = readRotationState();
  let queue = [...state.queue];
  if (queue.length === 0) {
    queue = shuffleStageIds(state.lastStageId);
  } else if (queue[0] === state.lastStageId && queue.length > 1) {
    const first = queue[0];
    queue[0] = queue[1];
    queue[1] = first;
  }

  const nextStage = queue[0];
  writeRotationState({
    queue: queue.slice(1),
    lastStageId: nextStage,
  });
  return nextStage;
}

const decodedImageCache = new Map<string, HTMLImageElement>();
const readyImageUrls = new Set<string>();

function preloadImageUrl(src: string): Promise<void> {
  if (readyImageUrls.has(src)) return Promise.resolve();

  const existing = decodedImageCache.get(src);
  if (existing) {
    if (existing.complete && existing.naturalWidth > 0) {
      readyImageUrls.add(src);
      return Promise.resolve();
    }
  }

  return new Promise((resolve) => {
    const img = existing ?? new Image();
    img.decoding = 'async';
    decodedImageCache.set(src, img);

    const finalize = () => {
      readyImageUrls.add(src);
      resolve();
    };

    const onLoaded = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    };

    img.addEventListener('load', onLoaded, { once: true });
    img.addEventListener('error', () => resolve(), { once: true });

    if (!existing) {
      img.src = src;
    }
    if (img.complete && img.naturalWidth > 0) {
      onLoaded();
    }
  });
}

export async function preloadSpotDiffStage(stageId: SpotDiffStageId): Promise<void> {
  const pair = STAGE_IMAGE_PAIRS[stageId];
  if (!pair) return;
  await Promise.all([preloadImageUrl(pair.original), preloadImageUrl(pair.modified)]);
}

export async function preloadAllSpotDiffStages(
  priorityFirst?: SpotDiffStageId,
): Promise<void> {
  const ordered = priorityFirst
    ? [priorityFirst, ...STAGE_ORDER.filter((id) => id !== priorityFirst)]
    : [...STAGE_ORDER];

  for (const id of ordered) {
    await preloadSpotDiffStage(id);
  }
}

interface SceneProps {
  stageId: SpotDiffStageId;
  variant: 'original' | 'modified';
}

export function SpotDiffSceneSvg({ stageId, variant }: SceneProps) {
  const pair = STAGE_IMAGE_PAIRS[stageId];
  const src = variant === 'original' ? pair.original : pair.modified;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(() =>
    readyImageUrls.has(src) ? src : null,
  );

  const loaded = readyImageUrls.has(src) || loadedSrc === src;

  return (
    <div className="relative h-full w-full bg-[#0A3642]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#0E4656]"
        />
      )}
      <img
        key={src}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="sync"
        fetchPriority="high"
        onLoad={() => {
          readyImageUrls.add(src);
          setLoadedSrc(src);
        }}
        className={`h-full w-full object-fill select-none block transition-opacity duration-150 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
