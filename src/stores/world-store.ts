import { create } from 'zustand';
import {
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_SPAWN_POSITION,
  resolveWalkablePosition,
} from '@/data/seireitei-layout';
import { getLandmarkById, getWorldById } from '@/data/worlds';
import type { CameraMode, Vec3 } from '@/types';

export const DEFAULT_ZOOM_DISTANCE = 18;
export const MIN_ZOOM_DISTANCE = 7;
export const MAX_ZOOM_DISTANCE = 36;

export interface InspectionFocus {
  position: Vec3;
  cameraOffset?: Vec3;
}

export interface SavedExploreState {
  focusPosition: Vec3;
  zoomDistance: number;
}

export interface LoadingStateUpdate {
  isLoading?: boolean;
  loadProgress?: number;
  loadError?: string | null;
}

export interface WorldStoreState {
  currentWorldId: string;
  cameraMode: CameraMode;
  focusPosition: Vec3;
  desiredDestination: Vec3 | null;
  zoomDistance: number;
  zoomStepNonce: number;
  inspectionFocus: InspectionFocus | null;
  savedExploreState: SavedExploreState | null;
  isLoading: boolean;
  loadProgress: number;
  loadError: string | null;
  webglSupported: boolean;
  selectedLandmarkId: string | null;

  setWorld: (worldId: string) => void;
  setCameraMode: (mode: CameraMode) => void;
  setFocusPosition: (pos: Vec3) => void;
  navigateTo: (pos: Vec3) => void;
  clearDestination: () => void;
  requestZoom: (delta: number) => void;
  setZoomDistance: (distance: number) => void;
  enterInspection: (pos: Vec3, offset?: Vec3) => void;
  exitInspection: () => void;
  jumpToLandmark: (landmarkId: string, options?: { inspect?: boolean }) => void;
  setLoadingState: (update: LoadingStateUpdate) => void;
  setWebglSupported: (supported: boolean) => void;
}

function clampZoom(distance: number): number {
  return Math.min(MAX_ZOOM_DISTANCE, Math.max(MIN_ZOOM_DISTANCE, distance));
}

function cloneVec3(v: Vec3): Vec3 {
  return [v[0], v[1], v[2]];
}

export const useWorldStore = create<WorldStoreState>()((set, get) => ({
  currentWorldId: 'seireitei',
  cameraMode: 'cinematic',
  focusPosition: cloneVec3(SEIREITEI_SPAWN_POSITION),
  desiredDestination: null,
  zoomDistance: DEFAULT_ZOOM_DISTANCE,
  zoomStepNonce: 0,
  inspectionFocus: null,
  savedExploreState: null,
  isLoading: true,
  loadProgress: 0,
  loadError: null,
  webglSupported: true,
  selectedLandmarkId: null,

  setWorld: (worldId) => {
    const world = getWorldById(worldId);
    const spawn = world
      ? cloneVec3(world.spawnPosition)
      : cloneVec3(SEIREITEI_SPAWN_POSITION);
    set({
      currentWorldId: worldId,
      focusPosition: spawn,
      desiredDestination: null,
      inspectionFocus: null,
      savedExploreState: null,
      selectedLandmarkId: null,
      cameraMode: 'explore',
    });
  },

  setCameraMode: (mode) => {
    set((state) => ({
      cameraMode: mode,
      inspectionFocus: mode === 'inspection' ? state.inspectionFocus : null,
      savedExploreState: mode === 'inspection' ? state.savedExploreState : null,
    }));
  },

  setFocusPosition: (pos) => {
    set({ focusPosition: cloneVec3(pos) });
  },

  navigateTo: (pos) => {
    const world = getWorldById(get().currentWorldId);
    const bounds = world?.navBounds ?? SEIREITEI_NAV_BOUNDS;
    const safeTarget = resolveWalkablePosition(pos, 0.85, bounds);
    set({
      desiredDestination: safeTarget,
      cameraMode: 'explore',
      inspectionFocus: null,
      savedExploreState: null,
    });
  },

  clearDestination: () => {
    set({ desiredDestination: null });
  },

  requestZoom: (delta) => {
    set((state) => ({
      zoomDistance: clampZoom(state.zoomDistance + delta),
      zoomStepNonce: state.zoomStepNonce + 1,
    }));
  },

  setZoomDistance: (distance) => {
    set({ zoomDistance: clampZoom(distance) });
  },

  enterInspection: (pos, offset) => {
    set((state) => {
      const savedExploreState =
        state.cameraMode === 'inspection' && state.savedExploreState
          ? state.savedExploreState
          : {
              focusPosition: cloneVec3(state.focusPosition),
              zoomDistance: state.zoomDistance,
            };

      return {
        cameraMode: 'inspection',
        desiredDestination: null,
        savedExploreState,
        inspectionFocus: {
          position: cloneVec3(pos),
          cameraOffset: offset ? cloneVec3(offset) : undefined,
        },
      };
    });
  },

  exitInspection: () => {
    set((state) => ({
      cameraMode: 'explore',
      inspectionFocus: null,
      selectedLandmarkId: null,
      focusPosition: state.savedExploreState
        ? cloneVec3(state.savedExploreState.focusPosition)
        : state.focusPosition,
      zoomDistance: state.savedExploreState
        ? clampZoom(state.savedExploreState.zoomDistance)
        : state.zoomDistance,
      savedExploreState: null,
    }));
  },

  jumpToLandmark: (landmarkId, options) => {
    const { currentWorldId } = get();
    const landmark = getLandmarkById(landmarkId, currentWorldId);
    if (!landmark) return;

    const world = getWorldById(currentWorldId);
    const bounds = world?.navBounds ?? SEIREITEI_NAV_BOUNDS;
    const safeApproach = resolveWalkablePosition(landmark.position, 0.9, bounds);

    if (options?.inspect) {
      set((state) => ({
        selectedLandmarkId: landmark.id,
        desiredDestination: null,
        focusPosition: safeApproach,
        savedExploreState:
          state.cameraMode === 'inspection' && state.savedExploreState
            ? state.savedExploreState
            : {
                focusPosition: safeApproach,
                zoomDistance: state.zoomDistance,
              },
        cameraMode: 'inspection',
        inspectionFocus: {
          position: cloneVec3(landmark.position),
          cameraOffset: cloneVec3(landmark.cameraOffset),
        },
      }));
      return;
    }

    set({
      selectedLandmarkId: landmark.id,
      cameraMode: 'explore',
      inspectionFocus: null,
      savedExploreState: null,
      desiredDestination: null,
      focusPosition: safeApproach,
    });
  },

  setLoadingState: (update) => {
    set((state) => ({
      isLoading: update.isLoading ?? state.isLoading,
      loadProgress:
        update.loadProgress !== undefined
          ? Math.min(100, Math.max(0, update.loadProgress))
          : state.loadProgress,
      loadError:
        update.loadError !== undefined ? update.loadError : state.loadError,
    }));
  },

  setWebglSupported: (supported) => {
    set({ webglSupported: supported });
  },
}));
