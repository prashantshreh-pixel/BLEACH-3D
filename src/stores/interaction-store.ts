import { create } from 'zustand';
import { getInteractionById } from '@/data/interactions';

const STORAGE_KEY = 'bleach-ros-interactions-v1';

interface PersistedInteractionProgress {
  visitedLandmarks: string[];
  discoveredIds: string[];
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function dedupeStrings(items: string[]): string[] {
  return Array.from(new Set(items.filter((v) => typeof v === 'string' && v.length > 0)));
}

function readStoredProgress(): PersistedInteractionProgress | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    const visitedLandmarks = Array.isArray(record.visitedLandmarks)
      ? dedupeStrings(record.visitedLandmarks.filter((v): v is string => typeof v === 'string'))
      : [];
    const discoveredIds = Array.isArray(record.discoveredIds)
      ? dedupeStrings(record.discoveredIds.filter((v): v is string => typeof v === 'string'))
      : [];
    return { visitedLandmarks, discoveredIds };
  } catch {
    return null;
  }
}

function writeStoredProgress(progress: PersistedInteractionProgress): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully
  }
}

export interface InteractionStoreState {
  hoveredInteractionId: string | null;
  activeInteractionId: string | null;
  visitedLandmarks: string[];
  discoveredIds: string[];
  hydrated: boolean;

  setHoveredInteraction: (id: string | null) => void;
  openInteraction: (id: string) => void;
  closeInteraction: () => void;
  markVisited: (id: string) => void;
  markDiscovered: (id: string) => void;
  hydrateFromStorage: () => void;
  resetProgress: () => void;
}

export const useInteractionStore = create<InteractionStoreState>()((set, get) => ({
  hoveredInteractionId: null,
  activeInteractionId: null,
  visitedLandmarks: [],
  discoveredIds: [],
  hydrated: false,

  setHoveredInteraction: (id) => {
    set({ hoveredInteractionId: id });
  },

  openInteraction: (id) => {
    const interaction = getInteractionById(id);
    set((state) => {
      const visitedLandmarks = dedupeStrings([...state.visitedLandmarks, id]);
      const extraIds = interaction ? [id, interaction.contentId] : [id];
      const discoveredIds = dedupeStrings([...state.discoveredIds, ...extraIds]);
      writeStoredProgress({ visitedLandmarks, discoveredIds });
      return {
        activeInteractionId: id,
        visitedLandmarks,
        discoveredIds,
      };
    });
  },

  closeInteraction: () => {
    set({ activeInteractionId: null });
  },

  markVisited: (id) => {
    const interaction = getInteractionById(id);
    set((state) => {
      const visitedLandmarks = dedupeStrings([...state.visitedLandmarks, id]);
      const extraIds = interaction ? [id, interaction.contentId] : [id];
      const discoveredIds = dedupeStrings([...state.discoveredIds, ...extraIds]);
      writeStoredProgress({ visitedLandmarks, discoveredIds });
      return { visitedLandmarks, discoveredIds };
    });
  },

  markDiscovered: (id) => {
    set((state) => {
      const discoveredIds = dedupeStrings([...state.discoveredIds, id]);
      writeStoredProgress({
        visitedLandmarks: state.visitedLandmarks,
        discoveredIds,
      });
      return { discoveredIds };
    });
  },

  hydrateFromStorage: () => {
    if (get().hydrated) return;
    const stored = readStoredProgress();
    if (!stored) {
      set({ hydrated: true });
      return;
    }
    set((state) => ({
      visitedLandmarks: dedupeStrings([
        ...stored.visitedLandmarks,
        ...state.visitedLandmarks,
      ]),
      discoveredIds: dedupeStrings([
        ...stored.discoveredIds,
        ...state.discoveredIds,
      ]),
      hydrated: true,
    }));
  },

  resetProgress: () => {
    if (isBrowser()) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    set({
      visitedLandmarks: [],
      discoveredIds: [],
      activeInteractionId: null,
    });
  },
}));
