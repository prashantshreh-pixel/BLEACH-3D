import { create } from 'zustand';
import {
  QualityPresetSchema,
  type AppMode,
  type QualityPreset,
} from '@/types';

const STORAGE_KEY = 'bleach-ros-ui-v1';

interface PersistedUiPrefs {
  audioEnabled: boolean;
  audioVolume: number;
  qualityPreset: QualityPreset;
  reducedMotion?: boolean;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.35;
  return Math.min(1, Math.max(0, volume));
}

function applyReducedMotionDomAttribute(reduced: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute(
    'data-reduced-motion',
    reduced ? 'true' : 'false'
  );
}

function getSystemReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readStoredUiPrefs(): PersistedUiPrefs | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;

    const parsedQuality = QualityPresetSchema.safeParse(record.qualityPreset);
    return {
      audioEnabled:
        typeof record.audioEnabled === 'boolean' ? record.audioEnabled : false,
      audioVolume:
        typeof record.audioVolume === 'number'
          ? clampVolume(record.audioVolume)
          : 0.35,
      qualityPreset: parsedQuality.success ? parsedQuality.data : 'balanced',
      reducedMotion:
        typeof record.reducedMotion === 'boolean'
          ? record.reducedMotion
          : undefined,
    };
  } catch {
    return null;
  }
}

function writeStoredUiPrefs(prefs: PersistedUiPrefs): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully
  }
}

export interface UiStoreState {
  appMode: AppMode;
  hasEnteredWorld: boolean;
  isMapOpen: boolean;
  isSettingsOpen: boolean;
  audioEnabled: boolean;
  audioVolume: number;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
  hydrated: boolean;

  setAppMode: (mode: AppMode) => void;
  enterWorld: () => void;
  setHasEnteredWorld: (entered: boolean) => void;
  setMapOpen: (open: boolean) => void;
  toggleMap: () => void;
  setSettingsOpen: (open: boolean) => void;
  toggleSettings: () => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleAudio: () => void;
  setAudioVolume: (volume: number) => void;
  setQualityPreset: (preset: QualityPreset) => void;
  setReducedMotion: (reduced: boolean) => void;
  toggleReducedMotion: () => void;
  hydrateFromStorage: () => void;
}

export const useUiStore = create<UiStoreState>()((set, get) => ({
  appMode: 'explore',
  hasEnteredWorld: false,
  isMapOpen: false,
  isSettingsOpen: false,
  audioEnabled: false,
  audioVolume: 0.35,
  qualityPreset: 'balanced',
  reducedMotion: false,
  hydrated: false,

  setAppMode: (mode) => {
    set({
      appMode: mode,
      isMapOpen: mode === 'archive' ? false : get().isMapOpen,
    });
  },

  enterWorld: () => {
    set({ hasEnteredWorld: true, appMode: 'explore' });
  },

  setHasEnteredWorld: (entered) => {
    set({ hasEnteredWorld: entered });
  },

  setMapOpen: (open) => {
    set((state) => ({
      isMapOpen: open,
      isSettingsOpen: open ? false : state.isSettingsOpen,
    }));
  },

  toggleMap: () => {
    set((state) => {
      const next = !state.isMapOpen;
      return {
        isMapOpen: next,
        isSettingsOpen: next ? false : state.isSettingsOpen,
      };
    });
  },

  setSettingsOpen: (open) => {
    set((state) => ({
      isSettingsOpen: open,
      isMapOpen: open ? false : state.isMapOpen,
    }));
  },

  toggleSettings: () => {
    set((state) => {
      const next = !state.isSettingsOpen;
      return {
        isSettingsOpen: next,
        isMapOpen: next ? false : state.isMapOpen,
      };
    });
  },

  setAudioEnabled: (enabled) => {
    set((state) => {
      writeStoredUiPrefs({
        audioEnabled: enabled,
        audioVolume: state.audioVolume,
        qualityPreset: state.qualityPreset,
        reducedMotion: state.reducedMotion,
      });
      return { audioEnabled: enabled };
    });
  },

  toggleAudio: () => {
    const next = !get().audioEnabled;
    get().setAudioEnabled(next);
  },

  setAudioVolume: (volume) => {
    const clamped = clampVolume(volume);
    set((state) => {
      writeStoredUiPrefs({
        audioEnabled: state.audioEnabled,
        audioVolume: clamped,
        qualityPreset: state.qualityPreset,
        reducedMotion: state.reducedMotion,
      });
      return { audioVolume: clamped };
    });
  },

  setQualityPreset: (preset) => {
    set((state) => {
      writeStoredUiPrefs({
        audioEnabled: state.audioEnabled,
        audioVolume: state.audioVolume,
        qualityPreset: preset,
        reducedMotion: state.reducedMotion,
      });
      return { qualityPreset: preset };
    });
  },

  setReducedMotion: (reduced) => {
    applyReducedMotionDomAttribute(reduced);
    set((state) => {
      writeStoredUiPrefs({
        audioEnabled: state.audioEnabled,
        audioVolume: state.audioVolume,
        qualityPreset: state.qualityPreset,
        reducedMotion: reduced,
      });
      return { reducedMotion: reduced };
    });
  },

  toggleReducedMotion: () => {
    const next = !get().reducedMotion;
    get().setReducedMotion(next);
  },

  hydrateFromStorage: () => {
    if (get().hydrated) return;
    const stored = readStoredUiPrefs();
    const systemReduced = getSystemReducedMotionPreference();
    const resolvedReduced =
      stored?.reducedMotion !== undefined ? stored.reducedMotion : systemReduced;

    applyReducedMotionDomAttribute(resolvedReduced);

    set({
      audioEnabled: stored?.audioEnabled ?? false,
      audioVolume: stored?.audioVolume ?? 0.35,
      qualityPreset: stored?.qualityPreset ?? 'balanced',
      reducedMotion: resolvedReduced,
      hydrated: true,
    });
  },
}));
