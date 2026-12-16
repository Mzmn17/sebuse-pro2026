import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Cloud,
  Copy,
  Database,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  LogIn,
  LogOut,
  Mail,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  AttractMediaConfig,
  GameKind,
  GameTimerConfig,
  MemoryDifficulty,
  PlayMode,
  PlayerProfileStats,
  SpotDiffStageId,
} from '../types/game';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  ATTRACT_MEDIA_PRESETS,
  compressImageFileToDataUrl,
  resolveAttractMediaSource,
} from '../utils/mediaStorage';
import {
  DEFAULT_GAME_TIMER_CONFIG,
  MAX_GAME_TIMER_SEC,
  MIN_GAME_TIMER_SEC,
  clampGameTimerSec,
  formatCountdownLabel,
  getRuneRushDurationSec,
} from '../utils/timerStorage';
import {
  SPOTDIFF_STAGES,
  STAGE_IMAGE_PAIRS,
  STAGE_ORDER,
} from './SpotDiffScenes';
import { firebaseConfig, parseFirebaseAuthError, type ParsedAuthError } from '../firebase/client';

export type AdminModalTab = 'media' | 'play' | 'timers' | 'reset' | 'database';

interface AdminModalProps {
  initialTab?: AdminModalTab;
  user: User | null;
  profileStats: PlayerProfileStats;
  inactivityTimeoutSec: number;
  memoryCount: number;
  spotDiffCount: number;
  mediaConfig: AttractMediaConfig;
  customVideoUrl: string | null;
  timerConfig: GameTimerConfig;
  onChangeInactivityTimeout: (sec: number) => void;
  onSignInGoogle: () => Promise<void>;
  onSignInEmail: (email: string, password: string) => Promise<void>;
  onSignUpEmail: (email: string, password: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveMediaConfig: (
    next: AttractMediaConfig,
  ) => Promise<{ savedTo: 'firebase' | 'device'; note?: string }>;
  onSaveTimerConfig: (
    next: GameTimerConfig,
  ) => Promise<{ savedTo: 'firebase' | 'device'; note?: string }>;
  onUploadCustomVideo: (file: File) => Promise<void>;
  onResetLeaderboard: (
    game: GameKind,
  ) => Promise<{ deletedCount: number; skippedCount: number }>;
  onPlaySpotDiffStage: (
    stageId: SpotDiffStageId,
    playMode: PlayMode,
    playerName: string,
  ) => void;
  onPlayMemoryGame: (
    difficulty: MemoryDifficulty,
    playMode: PlayMode,
    playerName: string,
  ) => void;
  onPreviewAttractLoop: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

const TIMEOUT_OPTIONS = [
  { sec: 30, label: '30 Detik' },
  { sec: 45, label: '45 Detik' },
  { sec: 60, label: '60 Detik' },
  { sec: 120, label: '2 Menit' },
  { sec: 300, label: '5 Menit' },
];

const RUNE_RUSH_EASY_PRESETS = [30, 45, 60, 90, 120];
const RUNE_RUSH_MEDIUM_PRESETS = [45, 60, 90, 120, 180];
const RUNE_RUSH_HARD_PRESETS = [60, 90, 120, 180, 240];
const ODINS_EYE_PRESETS = [60, 120, 180, 240, 300];

export function AdminModal({
  initialTab = 'media',
  user,
  profileStats,
  inactivityTimeoutSec,
  memoryCount,
  spotDiffCount,
  mediaConfig,
  customVideoUrl,
  timerConfig,
  onChangeInactivityTimeout,
  onSignInGoogle,
  onSignInEmail,
  onSignUpEmail,
  onResendVerification,
  onSignOut,
  onSaveMediaConfig,
  onSaveTimerConfig,
  onUploadCustomVideo,
  onResetLeaderboard,
  onPlaySpotDiffStage,
  onPlayMemoryGame,
  onPreviewAttractLoop,
  isFullscreen,
  onToggleFullscreen,
  onClose,
}: AdminModalProps) {
  const [activeTab, setActiveTab] = useState<AdminModalTab>(initialTab);
  const [adminPlayMode, setAdminPlayMode] = useState<PlayMode>('casual');
  const [adminPlayerName, setAdminPlayerName] = useState('Admin');
  const [adminPlayError, setAdminPlayError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authErrorInfo, setAuthErrorInfo] = useState<ParsedAuthError | null>(null);
  const [authNotice, setAuthNotice] = useState('');
  const [copiedDomain, setCopiedDomain] = useState(false);

  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [draftTimers, setDraftTimers] = useState<GameTimerConfig>(() => timerConfig);
  const [timerBusy, setTimerBusy] = useState(false);
  const [timerNotice, setTimerNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraftTimers(timerConfig);
  }, [timerConfig]);

  const [confirmResetGame, setConfirmResetGame] = useState<GameKind | null>(null);
  const [resetBusyGame, setResetBusyGame] = useState<GameKind | null>(null);
  const [resetNotice, setResetNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const resolvedMedia = resolveAttractMediaSource(mediaConfig, customVideoUrl);
  const isCloudAdmin = Boolean(
    user && user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified,
  );

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthErrorInfo(null);
    setAuthNotice('');
    try {
      await onSignInGoogle();
    } catch (err) {
      setAuthErrorInfo(parseFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setAuthErrorInfo({
        code: 'client/empty',
        needsAuthorizedDomain: false,
        hostname: '',
        message: 'Masukkan alamat email dan kata sandi terlebih dahulu.',
      });
      return;
    }

    setAuthBusy(true);
    setAuthErrorInfo(null);
    setAuthNotice('');
    try {
      if (emailMode === 'login') {
        await onSignInEmail(emailInput, passwordInput);
      } else {
        await onSignUpEmail(emailInput, passwordInput);
        setAuthNotice('Akun dibuat. Silakan cek kotak masuk email untuk verifikasi.');
      }
      setPasswordInput('');
    } catch (err) {
      setAuthErrorInfo(parseFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthBusy(true);
    setAuthErrorInfo(null);
    setAuthNotice('');
    try {
      await onResendVerification();
      setAuthNotice('Email verifikasi telah dikirim ulang. Cek kotak masuk atau folder spam Anda.');
    } catch (err) {
      setAuthErrorInfo(parseFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    setAuthErrorInfo(null);
    setAuthNotice('');
    try {
      await onSignOut();
    } catch (err) {
      setAuthErrorInfo(parseFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyHostname = async (hostname: string) => {
    try {
      await navigator.clipboard.writeText(hostname);
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleSelectPreset = async (presetId: (typeof ATTRACT_MEDIA_PRESETS)[number]['id']) => {
    const preset = ATTRACT_MEDIA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setMediaBusy(true);
    setMediaNotice(null);
    try {
      const res = await onSaveMediaConfig({
        mediaType: preset.mediaType,
        presetId: preset.id,
        customImageDataUrl: '',
        customVideoName: mediaConfig.customVideoName || '',
        updatedAtMs: Date.now(),
      });
      setMediaNotice({
        type: 'success',
        text:
          res.savedTo === 'firebase'
            ? `"${preset.label}" diterapkan dan disinkronkan ke Firebase.`
            : `"${preset.label}" diterapkan untuk layar looping perangkat ini.`,
      });
    } catch (err) {
      setMediaNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui media looping.',
      });
    } finally {
      setMediaBusy(false);
    }
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaBusy(true);
    setMediaNotice(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const res = await onSaveMediaConfig({
        mediaType: 'image',
        presetId: 'custom_image',
        customImageDataUrl: dataUrl,
        customVideoName: mediaConfig.customVideoName || '',
        updatedAtMs: Date.now(),
      });
      setMediaNotice({
        type: 'success',
        text:
          res.savedTo === 'firebase'
            ? 'Gambar kustom berhasil diunggah & disinkronkan ke Firebase.'
            : 'Gambar kustom berhasil diterapkan di layar looping.',
      });
    } catch (err) {
      setMediaNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses file gambar.',
      });
    } finally {
      setMediaBusy(false);
    }
  };

  const handleVideoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaBusy(true);
    setMediaNotice(null);
    try {
      await onUploadCustomVideo(file);
      setMediaNotice({
        type: 'success',
        text: `Video "${file.name}" siap diputar di layar looping perangkat ini.`,
      });
    } catch (err) {
      setMediaNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan file video.',
      });
    } finally {
      setMediaBusy(false);
    }
  };

  const handleConfirmReset = async (game: GameKind) => {
    setResetBusyGame(game);
    setResetNotice(null);
    try {
      const res = await onResetLeaderboard(game);
      setConfirmResetGame(null);
      const gameTitle = game === 'memory' ? 'Rune Rush' : "Odin's Eye";
      if (res.skippedCount > 0 && res.deletedCount === 0) {
        setResetNotice({
          type: 'error',
          text: `Sebagian skor cloud milik pemain lain di ${gameTitle} memerlukan login Admin (${ADMIN_BOOTSTRAP_EMAIL}).`,
        });
      } else if (res.skippedCount > 0) {
        setResetNotice({
          type: 'success',
          text: `${res.deletedCount} skor Anda di ${gameTitle} dihapus (${res.skippedCount} skor pemain lain memerlukan Admin).`,
        });
      } else {
        setResetNotice({
          type: 'success',
          text: `Peringkat ${gameTitle} di Firebase berhasil direset.`,
        });
      }
    } catch (err) {
      setConfirmResetGame(null);
      setResetNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mereset peringkat.',
      });
    } finally {
      setResetBusyGame(null);
    }
  };

  const handleSaveTimers = async (targetConfig: GameTimerConfig) => {
    const normalized: GameTimerConfig = {
      runeRushEasySec: clampGameTimerSec(
        targetConfig.runeRushEasySec,
        DEFAULT_GAME_TIMER_CONFIG.runeRushEasySec,
      ),
      runeRushMediumSec: clampGameTimerSec(
        targetConfig.runeRushMediumSec,
        DEFAULT_GAME_TIMER_CONFIG.runeRushMediumSec,
      ),
      runeRushHardSec: clampGameTimerSec(
        targetConfig.runeRushHardSec,
        DEFAULT_GAME_TIMER_CONFIG.runeRushHardSec,
      ),
      odinsEyeSec: clampGameTimerSec(
        targetConfig.odinsEyeSec,
        DEFAULT_GAME_TIMER_CONFIG.odinsEyeSec,
      ),
      updatedAtMs: Date.now(),
    };
    setDraftTimers(normalized);
    setTimerBusy(true);
    setTimerNotice(null);
    try {
      const res = await onSaveTimerConfig(normalized);
      setTimerNotice({
        type: 'success',
        text:
          res.savedTo === 'firebase'
            ? 'Waktu hitung mundur setiap permainan disimpan & disinkronkan ke Firebase.'
            : res.note || 'Waktu hitung mundur setiap permainan disimpan untuk perangkat ini.',
      });
    } catch (err) {
      setTimerNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan waktu.',
      });
    } finally {
      setTimerBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0E4656] p-5 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#ff422c]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Panel Pengelola Aplikasi</span>
            </div>
            <h2
              id="admin-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5"
            >
              Menu Admin
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu admin"
            className="rounded-lg p-2 text-white hover:bg-[#166479] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 rounded-xl bg-[#0A3642]/90 p-1 border border-white/15 mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeTab === 'media'
                ? 'bg-[#ff422c] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Film className="h-4 w-4 shrink-0" />
            <span>Media Looping</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeTab === 'play'
                ? 'bg-[#ff422c] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Play className="h-4 w-4 shrink-0" />
            <span>Mainkan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timers')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeTab === 'timers'
                ? 'bg-[#ff422c] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Timer className="h-4 w-4 shrink-0" />
            <span>Waktu Game</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reset')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeTab === 'reset'
                ? 'bg-[#ff422c] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Reset Skor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('database')}
            className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
              activeTab === 'database'
                ? 'bg-[#ff422c] text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Database className="h-4 w-4 shrink-0" />
            <span>Akun Firebase</span>
          </button>
        </div>

        {/* Tab 1: Looping Media Settings */}
        {activeTab === 'media' && (
          <div className="space-y-5">
            {/* Active Preview Strip */}
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-white/15 bg-[#0A3642]/80 p-3.5">
              <div className="relative h-28 w-full sm:w-44 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#115365]">
                {resolvedMedia.mediaType === 'video' ? (
                  <video
                    key={resolvedMedia.src}
                    src={resolvedMedia.src}
                    poster={resolvedMedia.posterSrc}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={resolvedMedia.src}
                    alt="Pratinjau media looping"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="text-xs font-medium text-emerald-300">
                  {resolvedMedia.mediaType === 'video' ? 'Mode Video Looping' : 'Mode Gambar Statis'}
                </div>
                <div className="text-sm font-semibold text-white mt-0.5">
                  {mediaConfig.presetId === 'custom_image'
                    ? 'Gambar Kustom Unggahan Admin'
                    : mediaConfig.presetId === 'custom_video'
                      ? mediaConfig.customVideoName || 'Video Kustom Perangkat'
                      : ATTRACT_MEDIA_PRESETS.find((p) => p.id === mediaConfig.presetId)?.label ||
                        'Video Sebuse Pro Terbaru'}
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Video bawaan telah dikompresi agar cepat tampil saat dibuka dari perangkat lain.
                </p>
                <button
                  type="button"
                  onClick={onPreviewAttractLoop}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#115365] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#166479] transition-colors whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Buka Layar Looping
                </button>
              </div>
            </div>

            {/* Built-in Presets */}
            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-200">
                Pilih Video atau Gambar Bawaan
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ATTRACT_MEDIA_PRESETS.map((preset) => {
                  const isActive = mediaConfig.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={mediaBusy}
                      onClick={() => void handleSelectPreset(preset.id)}
                      className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors disabled:opacity-50 ${
                        isActive
                          ? 'border-[#ff422c] bg-[#ff422c]/15'
                          : 'border-white/15 bg-[#0A3642]/65 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={preset.posterSrc}
                        alt={preset.label}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover border border-white/15"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                          {preset.mediaType === 'video' ? (
                            <Film className="h-3.5 w-3.5 text-[#ff422c] shrink-0" />
                          ) : (
                            <ImageIcon className="h-3.5 w-3.5 text-[#ff422c] shrink-0" />
                          )}
                          <span className="truncate">{preset.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
                          {preset.description}
                        </p>
                      </div>
                      {isActive && <Check className="h-4 w-4 text-[#ff422c] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom File Upload */}
            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-200">
                Atau Unggah Gambar / Video Sendiri
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={mediaBusy}
                  onClick={() => imageInputRef.current?.click()}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold text-white transition-colors disabled:opacity-50 min-h-[46px] ${
                    mediaConfig.presetId === 'custom_image'
                      ? 'border-[#ff422c] bg-[#ff422c]/20'
                      : 'border-white/20 bg-[#0A3642]/75 hover:bg-[#166479]'
                  }`}
                >
                  <Upload className="h-4 w-4 text-[#ff422c]" />
                  <span>Unggah Gambar Kustom</span>
                </button>

                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={mediaBusy}
                  onClick={() => videoInputRef.current?.click()}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold text-white transition-colors disabled:opacity-50 min-h-[46px] ${
                    mediaConfig.presetId === 'custom_video'
                      ? 'border-[#ff422c] bg-[#ff422c]/20'
                      : 'border-white/20 bg-[#0A3642]/75 hover:bg-[#166479]'
                  }`}
                >
                  <Film className="h-4 w-4 text-[#ff422c]" />
                  <span>Unggah Video Kustom</span>
                </button>
              </div>
              {!isCloudAdmin && (
                <p className="text-[11px] text-slate-300">
                  Masuk dengan akun Admin ({ADMIN_BOOTSTRAP_EMAIL}) di tab Akun Firebase agar perubahan gambar/video bawaan otomatis sinkron ke perangkat lain.
                </p>
              )}
            </div>

            {mediaNotice && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  mediaNotice.type === 'success'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                }`}
              >
                {mediaNotice.text}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Direct Game Launcher & Image Picker */}
        {activeTab === 'play' && (
          <div className="space-y-5">
            {/* Play Mode Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0A3642]/80 p-3.5">
              <div>
                <div className="text-sm font-semibold text-white">Mode Bermain Admin</div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Pilih gambar mana saja untuk langsung dimainkan tanpa perlu mengikuti urutan sesi.
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-[#072933] p-1 border border-white/15 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setAdminPlayMode('casual');
                    setAdminPlayError('');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[34px] ${
                    adminPlayMode === 'casual'
                      ? 'bg-[#ff422c] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Mode Santai
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminPlayMode('ranked');
                    setAdminPlayError('');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[34px] ${
                    adminPlayMode === 'ranked'
                      ? 'bg-[#ff422c] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Catat Peringkat
                </button>
              </div>
            </div>

            {adminPlayMode === 'ranked' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-player-name"
                  className="block text-xs font-medium text-slate-200"
                >
                  Nama Pemain untuk Papan Peringkat
                </label>
                <input
                  id="admin-player-name"
                  type="text"
                  maxLength={24}
                  value={adminPlayerName}
                  onChange={(e) => {
                    setAdminPlayerName(e.target.value);
                    setAdminPlayError('');
                  }}
                  placeholder="Masukkan nama pemain (min. 2 huruf)"
                  className="w-full rounded-xl border border-white/20 bg-[#115365]/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-300/70 focus:border-[#ff422c] focus:outline-none"
                />
                {adminPlayError && (
                  <p className="text-xs text-rose-400">{adminPlayError}</p>
                )}
              </div>
            )}

            {/* Odin's Eye Direct Image Picker */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Search className="h-4 w-4 text-[#ff422c]" />
                  <span>Odin&apos;s Eye — Pilih Gambar Langsung</span>
                </div>
                <span className="text-xs text-slate-300 font-mono-num">
                  {STAGE_ORDER.length} pilihan gambar · {formatCountdownLabel(timerConfig.odinsEyeSec)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {STAGE_ORDER.map((id) => {
                  const stage = SPOTDIFF_STAGES[id];
                  const thumb = STAGE_IMAGE_PAIRS[id].original;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        const cleaned = adminPlayerName.trim().replace(/\s+/g, ' ');
                        if (adminPlayMode === 'ranked' && cleaned.length < 2) {
                          setAdminPlayError('Nama pemain minimal 2 karakter untuk mencatat peringkat.');
                          return;
                        }
                        onPlaySpotDiffStage(id, adminPlayMode, cleaned || 'Admin');
                      }}
                      className="group overflow-hidden rounded-xl border border-white/15 bg-[#0A3642]/80 text-left hover:border-[#ff422c] transition-colors flex flex-col"
                    >
                      <div className="relative aspect-[16/9] w-full bg-[#115365] overflow-hidden">
                        <img
                          src={thumb}
                          alt={stage.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-[#ff422c] px-2.5 py-1 text-[11px] font-bold text-white shadow">
                          <Play className="h-3 w-3 fill-current" />
                          Mainkan
                        </span>
                      </div>
                      <div className="p-2.5">
                        <div className="text-xs font-bold text-white truncate">{stage.title}</div>
                        <div className="text-[11px] text-slate-300 mt-0.5 font-mono-num">
                          {stage.differences.length} perbedaan
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rune Rush Quick Launcher */}
            <div className="space-y-2 border-t border-white/15 pt-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Layers className="h-4 w-4 text-[#ff422c]" />
                <span>Rune Rush — Pilih Level Langsung</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'easy', label: 'Mudah (4×3)' },
                    { id: 'medium', label: 'Sedang (4×4)' },
                    { id: 'hard', label: 'Sulit (6×4)' },
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      const cleaned = adminPlayerName.trim().replace(/\s+/g, ' ');
                      if (adminPlayMode === 'ranked' && cleaned.length < 2) {
                        setAdminPlayError('Nama pemain minimal 2 karakter untuk mencatat peringkat.');
                        return;
                      }
                      onPlayMemoryGame(lvl.id, adminPlayMode, cleaned || 'Admin');
                    }}
                    className="rounded-xl border border-white/15 bg-[#0A3642]/80 px-3 py-2.5 text-left hover:border-[#ff422c] hover:bg-[#115365]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-bold text-white">
                      <span>{lvl.label}</span>
                      <Play className="h-3.5 w-3.5 text-[#ff422c] shrink-0" />
                    </div>
                    <div className="text-[11px] text-slate-300 font-mono-num mt-0.5">
                      {formatCountdownLabel(getRuneRushDurationSec(timerConfig, lvl.id))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Per-Game Countdown Timer Configuration */}
        {activeTab === 'timers' && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Atur durasi waktu hitung mundur ({MIN_GAME_TIMER_SEC}–{MAX_GAME_TIMER_SEC} detik) untuk setiap permainan dan level sebelum sesi dimulai.
            </p>

            {/* Rune Rush Timers */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-[#ff422c]/15 p-2 text-[#ff422c] shrink-0">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Rune Rush (Kartu Huruf Nordik)</h3>
                  <p className="text-[11px] text-slate-300">
                    Sesuaikan batas waktu hitung mundur untuk masing-masing tingkat kesulitan.
                  </p>
                </div>
              </div>

              {/* Easy */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-white">Level Mudah (4×3)</span>
                    <span className="ml-2 text-[11px] text-[#ff422c] font-mono-num">
                      {formatCountdownLabel(draftTimers.runeRushEasySec)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      aria-label="Waktu Rune Rush Mudah dalam detik"
                      min={MIN_GAME_TIMER_SEC}
                      max={MAX_GAME_TIMER_SEC}
                      value={draftTimers.runeRushEasySec}
                      onChange={(e) => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushEasySec: Math.max(0, Number(e.target.value) || 0),
                        }));
                      }}
                      onBlur={() =>
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushEasySec: clampGameTimerSec(
                            prev.runeRushEasySec,
                            DEFAULT_GAME_TIMER_CONFIG.runeRushEasySec,
                          ),
                        }))
                      }
                      className="w-20 rounded-lg border border-white/20 bg-[#115365]/70 px-2.5 py-1.5 text-right font-mono-num text-xs text-white focus:border-[#ff422c] focus:outline-none"
                    />
                    <span className="text-xs text-slate-300">detik</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RUNE_RUSH_EASY_PRESETS.map((sec) => (
                    <button
                      key={`easy-${sec}`}
                      type="button"
                      onClick={() => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({ ...prev, runeRushEasySec: sec }));
                      }}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-mono-num font-semibold text-white transition-colors ${
                        draftTimers.runeRushEasySec === sec
                          ? 'border-[#ff422c] bg-[#ff422c]/25'
                          : 'border-white/15 bg-[#072933] hover:border-white/30'
                      }`}
                    >
                      {sec}d
                    </button>
                  ))}
                </div>
              </div>

              {/* Medium */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-white">Level Sedang (4×4)</span>
                    <span className="ml-2 text-[11px] text-[#ff422c] font-mono-num">
                      {formatCountdownLabel(draftTimers.runeRushMediumSec)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      aria-label="Waktu Rune Rush Sedang dalam detik"
                      min={MIN_GAME_TIMER_SEC}
                      max={MAX_GAME_TIMER_SEC}
                      value={draftTimers.runeRushMediumSec}
                      onChange={(e) => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushMediumSec: Math.max(0, Number(e.target.value) || 0),
                        }));
                      }}
                      onBlur={() =>
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushMediumSec: clampGameTimerSec(
                            prev.runeRushMediumSec,
                            DEFAULT_GAME_TIMER_CONFIG.runeRushMediumSec,
                          ),
                        }))
                      }
                      className="w-20 rounded-lg border border-white/20 bg-[#115365]/70 px-2.5 py-1.5 text-right font-mono-num text-xs text-white focus:border-[#ff422c] focus:outline-none"
                    />
                    <span className="text-xs text-slate-300">detik</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RUNE_RUSH_MEDIUM_PRESETS.map((sec) => (
                    <button
                      key={`med-${sec}`}
                      type="button"
                      onClick={() => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({ ...prev, runeRushMediumSec: sec }));
                      }}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-mono-num font-semibold text-white transition-colors ${
                        draftTimers.runeRushMediumSec === sec
                          ? 'border-[#ff422c] bg-[#ff422c]/25'
                          : 'border-white/15 bg-[#072933] hover:border-white/30'
                      }`}
                    >
                      {sec}d
                    </button>
                  ))}
                </div>
              </div>

              {/* Hard */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-white">Level Sulit (6×4)</span>
                    <span className="ml-2 text-[11px] text-[#ff422c] font-mono-num">
                      {formatCountdownLabel(draftTimers.runeRushHardSec)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      aria-label="Waktu Rune Rush Sulit dalam detik"
                      min={MIN_GAME_TIMER_SEC}
                      max={MAX_GAME_TIMER_SEC}
                      value={draftTimers.runeRushHardSec}
                      onChange={(e) => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushHardSec: Math.max(0, Number(e.target.value) || 0),
                        }));
                      }}
                      onBlur={() =>
                        setDraftTimers((prev) => ({
                          ...prev,
                          runeRushHardSec: clampGameTimerSec(
                            prev.runeRushHardSec,
                            DEFAULT_GAME_TIMER_CONFIG.runeRushHardSec,
                          ),
                        }))
                      }
                      className="w-20 rounded-lg border border-white/20 bg-[#115365]/70 px-2.5 py-1.5 text-right font-mono-num text-xs text-white focus:border-[#ff422c] focus:outline-none"
                    />
                    <span className="text-xs text-slate-300">detik</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RUNE_RUSH_HARD_PRESETS.map((sec) => (
                    <button
                      key={`hard-${sec}`}
                      type="button"
                      onClick={() => {
                        setTimerNotice(null);
                        setDraftTimers((prev) => ({ ...prev, runeRushHardSec: sec }));
                      }}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-mono-num font-semibold text-white transition-colors ${
                        draftTimers.runeRushHardSec === sec
                          ? 'border-[#ff422c] bg-[#ff422c]/25'
                          : 'border-white/15 bg-[#072933] hover:border-white/30'
                      }`}
                    >
                      {sec}d
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Odin's Eye Timer */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-[#ff422c]/15 p-2 text-[#ff422c] shrink-0">
                    <Search className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Odin&apos;s Eye{' '}
                      <span className="ml-1.5 text-xs font-mono-num font-semibold text-[#ff422c]">
                        ({formatCountdownLabel(draftTimers.odinsEyeSec)})
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      Waktu hitung mundur untuk 1 gambar berurutan per sesi pemain.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    aria-label="Waktu Odin's Eye dalam detik"
                    min={MIN_GAME_TIMER_SEC}
                    max={MAX_GAME_TIMER_SEC}
                    value={draftTimers.odinsEyeSec}
                    onChange={(e) => {
                      setTimerNotice(null);
                      setDraftTimers((prev) => ({
                        ...prev,
                        odinsEyeSec: Math.max(0, Number(e.target.value) || 0),
                      }));
                    }}
                    onBlur={() =>
                      setDraftTimers((prev) => ({
                        ...prev,
                        odinsEyeSec: clampGameTimerSec(
                          prev.odinsEyeSec,
                          DEFAULT_GAME_TIMER_CONFIG.odinsEyeSec,
                        ),
                      }))
                    }
                    className="w-20 rounded-lg border border-white/20 bg-[#115365]/70 px-2.5 py-1.5 text-right font-mono-num text-xs text-white focus:border-[#ff422c] focus:outline-none"
                  />
                  <span className="text-xs text-slate-300">detik</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ODINS_EYE_PRESETS.map((sec) => (
                  <button
                    key={`odin-${sec}`}
                    type="button"
                    onClick={() => {
                      setTimerNotice(null);
                      setDraftTimers((prev) => ({ ...prev, odinsEyeSec: sec }));
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-mono-num font-semibold text-white transition-colors ${
                      draftTimers.odinsEyeSec === sec
                        ? 'border-[#ff422c] bg-[#ff422c]/25'
                        : 'border-white/15 bg-[#072933] hover:border-white/30'
                    }`}
                  >
                    {sec >= 60 && sec % 60 === 0 ? `${sec / 60} Menit (${sec}d)` : `${sec}d`}
                  </button>
                ))}
              </div>
            </div>

            {/* Save & Reset Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={timerBusy}
                onClick={() =>
                  void handleSaveTimers({
                    ...DEFAULT_GAME_TIMER_CONFIG,
                    updatedAtMs: Date.now(),
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#0A3642] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#166479] disabled:opacity-50 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default
              </button>

              <button
                type="button"
                disabled={timerBusy}
                onClick={() => void handleSaveTimers(draftTimers)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#ff5b47] disabled:opacity-50 transition-colors"
              >
                <Check className="h-4 w-4 text-white" />
                {timerBusy ? 'Menyimpan...' : 'Simpan Waktu Game'}
              </button>
            </div>

            {timerNotice && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  timerNotice.type === 'success'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                }`}
              >
                {timerNotice.text}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Reset Leaderboard per Game */}
        {activeTab === 'reset' && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Bersihkan papan skor Firebase masing-masing permainan secara terpisah sebelum sesi acara atau turnamen baru dimulai.
            </p>

            {/* Rune Rush Reset Row */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-[#ff422c]/15 p-2.5 text-[#ff422c] shrink-0">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Peringkat Rune Rush</h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Tercatat{' '}
                    <span className="font-mono-num font-semibold text-white">{memoryCount}</span>{' '}
                    entri skor di Firebase Firestore.
                  </p>
                </div>
              </div>

              {confirmResetGame === 'memory' ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={resetBusyGame !== null}
                    onClick={() => void handleConfirmReset('memory')}
                    className="rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 whitespace-nowrap"
                  >
                    {resetBusyGame === 'memory' ? 'Menghapus...' : 'Ya, Hapus'}
                  </button>
                  <button
                    type="button"
                    disabled={resetBusyGame !== null}
                    onClick={() => setConfirmResetGame(null)}
                    className="rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-white hover:bg-[#166479] whitespace-nowrap"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!user || memoryCount === 0 || resetBusyGame !== null}
                  onClick={() => {
                    setResetNotice(null);
                    setConfirmResetGame('memory');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-400/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Rune Rush
                </button>
              )}
            </div>

            {/* Odin's Eye Reset Row */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-[#ff422c]/15 p-2.5 text-[#ff422c] shrink-0">
                  <Search className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Peringkat Odin&apos;s Eye</h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Tercatat{' '}
                    <span className="font-mono-num font-semibold text-white">{spotDiffCount}</span>{' '}
                    entri skor di Firebase Firestore.
                  </p>
                </div>
              </div>

              {confirmResetGame === 'spot_diff' ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={resetBusyGame !== null}
                    onClick={() => void handleConfirmReset('spot_diff')}
                    className="rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-50 whitespace-nowrap"
                  >
                    {resetBusyGame === 'spot_diff' ? 'Menghapus...' : 'Ya, Hapus'}
                  </button>
                  <button
                    type="button"
                    disabled={resetBusyGame !== null}
                    onClick={() => setConfirmResetGame(null)}
                    className="rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-white hover:bg-[#166479] whitespace-nowrap"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!user || spotDiffCount === 0 || resetBusyGame !== null}
                  onClick={() => {
                    setResetNotice(null);
                    setConfirmResetGame('spot_diff');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-400/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Odin&apos;s Eye
                </button>
              )}
            </div>

            {resetNotice && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  resetNotice.type === 'success'
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                }`}
              >
                {resetNotice.text}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Firebase Account & General Options (Single Firebase Database) */}
        {activeTab === 'database' && (
          <div className="space-y-5">
            {/* Active Firebase Project Banner */}
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Cloud className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-emerald-200">
                    Database Utama: Firebase Firestore Real-Time
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Proyek aktif: <span className="font-mono-num text-white">{firebaseConfig.projectId}</span>
                  </div>
                </div>
              </div>
              <span className="rounded-md bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                Cloud Aktif
              </span>
            </div>

            {/* Firebase Account Connection Card */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {user
                      ? user.displayName || user.email || 'Akun Firebase Terhubung'
                      : 'Hubungkan Akun Firebase ke Email'}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {user
                      ? user.email
                      : 'Masuk dengan Google atau Email untuk menyimpan skor dan membaca papan peringkat.'}
                  </div>
                </div>

                {user ? (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignOut}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166479] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <LogOut className="h-4 w-4 text-white" />
                    Keluar
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#ff422c] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#ff5b47] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <LogIn className="h-4 w-4 text-white" />
                    {authBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}
                  </button>
                )}
              </div>

              {authErrorInfo && (
                <p className="text-xs text-rose-400 leading-relaxed">
                  {authErrorInfo.message}
                </p>
              )}

              {authErrorInfo?.needsAuthorizedDomain && authErrorInfo.hostname && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ff422c]/40 bg-[#ff422c]/15 px-3 py-2 text-xs">
                  <span className="font-mono-num text-white truncate">
                    {authErrorInfo.hostname}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyHostname(authErrorInfo.hostname)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#ff422c] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap"
                  >
                    <Copy className="h-3 w-3 text-white" />
                    {copiedDomain ? 'Tersalin' : 'Salin Domain'}
                  </button>
                </div>
              )}

              {authNotice && (
                <p className="text-xs text-emerald-300 leading-relaxed">{authNotice}</p>
              )}

              {user && !user.emailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ff422c]/40 bg-[#ff422c]/15 px-3 py-2 text-xs text-white">
                  <span>Email belum diverifikasi. Cek kotak masuk Anda untuk menyimpan skor.</span>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleResendVerification()}
                    className="rounded-md bg-[#ff422c] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#ff5b47] disabled:opacity-50 whitespace-nowrap"
                  >
                    Kirim Ulang Verifikasi
                  </button>
                </div>
              )}

              {/* Direct Email & Password Sign-In / Sign-Up (works inside iframe even when popups are blocked) */}
              {!user && (
                <form
                  onSubmit={handleEmailSubmit}
                  className="border-t border-white/15 pt-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                      <Mail className="h-3.5 w-3.5 text-[#ff422c]" />
                      Atau Hubungkan dengan Email &amp; Kata Sandi
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode((m) => (m === 'login' ? 'register' : 'login'));
                        setAuthErrorInfo(null);
                      }}
                      className="text-[11px] font-medium text-white hover:text-[#ff422c] underline underline-offset-2"
                    >
                      {emailMode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="email@contoh.com"
                      className="rounded-lg border border-white/20 bg-[#115365]/60 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 focus:border-[#ff422c] focus:outline-none min-h-[38px]"
                    />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Kata sandi (min. 6)"
                      className="rounded-lg border border-white/20 bg-[#115365]/60 px-3 py-2 text-xs text-white placeholder:text-slate-300/70 focus:border-[#ff422c] focus:outline-none min-h-[38px]"
                    />
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="rounded-lg border border-[#ff422c]/70 bg-[#ff422c]/25 px-3 py-2 text-xs font-semibold text-white hover:bg-[#ff422c]/35 disabled:opacity-50 transition-colors whitespace-nowrap min-h-[38px]"
                    >
                      {authBusy
                        ? 'Memproses...'
                        : emailMode === 'login'
                          ? 'Masuk dengan Email'
                          : 'Daftar Akun Email'}
                    </button>
                  </div>
                </form>
              )}

              {/* Personal High Score Summary */}
              <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-center">
                <div>
                  <div className="text-[11px] text-slate-400">Terbaik Rune Rush</div>
                  <div className="font-mono-num text-sm font-bold text-[#ff422c] mt-0.5">
                    {profileStats.bestMemoryScore.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Terbaik Odin&apos;s Eye</div>
                  <div className="font-mono-num text-sm font-bold text-[#ff422c] mt-0.5">
                    {profileStats.bestSpotDiffScore.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Total Tercatat</div>
                  <div className="font-mono-num text-sm font-bold text-white mt-0.5">
                    {profileStats.gamesPlayed}
                  </div>
                </div>
              </div>
            </div>

            {/* Fullscreen Display Option */}
            <div className="rounded-xl border border-white/15 bg-[#0A3642]/75 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">Tampilan Layar Penuh (Full Screen)</div>
                <div className="text-xs text-slate-300 mt-0.5">
                  Tampilkan seluruh halaman permainan dan layar looping memenuhi layar perangkat.
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleFullscreen}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap min-h-[40px] ${
                  isFullscreen
                    ? 'border border-[#ff422c] bg-[#ff422c]/25 hover:bg-[#ff422c]/35'
                    : 'bg-[#ff422c] hover:bg-[#ff5b47]'
                }`}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4 text-white" /> : <Maximize2 className="h-4 w-4 text-white" />}
                <span>{isFullscreen ? 'Keluar Layar Penuh' : 'Aktifkan Full Screen'}</span>
              </button>
            </div>

            {/* Idle Video Looping Timeout Setting */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <Clock className="h-4 w-4 text-[#ff422c]" />
                <span>Kembali Otomatis ke Layar Looping Jika Tidak Aktif</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {TIMEOUT_OPTIONS.map((opt) => (
                  <button
                    key={opt.sec}
                    type="button"
                    onClick={() => onChangeInactivityTimeout(opt.sec)}
                    className={`rounded-lg border py-2 px-1 text-xs font-medium text-white transition-colors whitespace-nowrap ${
                      inactivityTimeoutSec === opt.sec
                        ? 'border-[#ff422c] bg-[#ff422c]/25 font-semibold'
                        : 'border-white/15 bg-[#0A3642]/70 hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end border-t border-white/15 pt-4 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#ff422c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff5b47] transition-colors whitespace-nowrap min-h-[44px]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
