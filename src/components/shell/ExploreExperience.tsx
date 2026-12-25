'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { AmbientAudioEngine } from '@/components/hud/AmbientAudioEngine';
import { ExploreHud } from '@/components/hud/ExploreHud';
import { InteractionPanel } from '@/components/overlays/InteractionPanel';
import { SettingsModal } from '@/components/overlays/SettingsModal';
import { WorldMapModal } from '@/components/overlays/WorldMapModal';
import { WorldLoadingScreen } from '@/components/shell/WorldLoadingScreen';
import { getLandmarkById } from '@/data';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { useInteractionStore, useUiStore, useWorldStore } from '@/stores';

interface WorldCanvasProps {
  worldId?: string;
  className?: string;
}

/**
 * Dynamically load WorldCanvas at module scope (ssr: false) so it NEVER remounts
 * when overlays, inspection drawers, map modals, or settings toggle.
 */
const DynamicWorldCanvas = dynamic<WorldCanvasProps>(
  () => import('@/world/engine/WorldCanvas'),
  {
    ssr: false,
    loading: () => (
      <WorldLoadingScreen message="LOADING SEIREITEI 3D ENGINE" />
    ),
  }
);

interface ExploreExperienceProps {
  worldId?: string;
}

export function ExploreExperience({
  worldId = 'seireitei',
}: ExploreExperienceProps) {
  useHydrateStores();

  const isLoading = useWorldStore((s) => s.isLoading);
  const loadProgress = useWorldStore((s) => s.loadProgress);
  const loadError = useWorldStore((s) => s.loadError);
  const webglSupported = useWorldStore((s) => s.webglSupported);

  // Sync Explore mode and handle optional `?landmark=<id>` deep-links from Archive Mode
  useEffect(() => {
    const ui = useUiStore.getState();
    ui.setAppMode('explore');

    const worldStore = useWorldStore.getState();
    if (worldStore.currentWorldId !== worldId) {
      worldStore.setWorld(worldId);
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const landmarkParam = params.get('landmark');
      if (landmarkParam) {
        const landmark = getLandmarkById(landmarkParam, worldId);
        if (landmark) {
          useInteractionStore.getState().closeInteraction();
          worldStore.jumpToLandmark(landmark.id);
          ui.setHasEnteredWorld(true);
        }
      }
    }
  }, [worldId]);

  // Convenience Escape key dismissal (never required for touch/mouse UX)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const ui = useUiStore.getState();
      if (ui.isSettingsOpen) {
        ui.setSettingsOpen(false);
        return;
      }
      if (ui.isMapOpen) {
        ui.setMapOpen(false);
        return;
      }
      const interaction = useInteractionStore.getState();
      if (interaction.activeInteractionId) {
        interaction.closeInteraction();
        useWorldStore.getState().exitInspection();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const hasWebglFailure = !webglSupported || Boolean(loadError);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-void select-none">
      {/* Persistent 3D World Canvas Layer — NEVER unmounted on UI changes */}
      <div className="absolute inset-0 z-0">
        <DynamicWorldCanvas worldId={worldId} className="h-full w-full" />
      </div>

      {/* Loading Veil while Three.js scene initializes (WorldCanvas renders WebGLFallbackCard on failure) */}
      {isLoading && !hasWebglFailure && (
        <WorldLoadingScreen
          message="INITIALIZING SEIREITEI COURTYARD"
          progress={loadProgress}
        />
      )}

      {/* Interactive Explore HUD & Overlays */}
      {!hasWebglFailure && <ExploreHud worldId={worldId} />}
      <InteractionPanel />
      <WorldMapModal />
      <SettingsModal />
      <AmbientAudioEngine />
    </main>
  );
}
