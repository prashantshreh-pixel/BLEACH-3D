'use client';

import Link from 'next/link';
import {
  BookOpen,
  Compass,
  Map,
  Minus,
  Plus,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { toggleAmbientAudioFromUserGesture } from '@/components/hud/AmbientAudioEngine';
import { BleachMark } from '@/components/ui/BleachMark';
import {
  SEIREITEI_LANDMARKS,
  SEIREITEI_SPAWN_POSITION,
  getInteractionById,
  getWorldById,
} from '@/data';
import { useIsTouchDevice } from '@/hooks/useIsTouchDevice';
import { INTERACTION_TYPE_META, stopCanvasPropagation } from '@/lib/routes';
import {
  DEFAULT_ZOOM_DISTANCE,
  MAX_ZOOM_DISTANCE,
  MIN_ZOOM_DISTANCE,
  useInteractionStore,
  useUiStore,
  useWorldStore,
} from '@/stores';

interface ExploreHudProps {
  worldId: string;
}

const ZOOM_BUTTON_STEP = 3.5;

export function ExploreHud({ worldId }: ExploreHudProps) {
  const cameraMode = useWorldStore((s) => s.cameraMode);
  const focusPosition = useWorldStore((s) => s.focusPosition);
  const zoomDistance = useWorldStore((s) => s.zoomDistance);

  const hoveredInteractionId = useInteractionStore(
    (s) => s.hoveredInteractionId
  );
  const activeInteractionId = useInteractionStore((s) => s.activeInteractionId);
  const visitedLandmarks = useInteractionStore((s) => s.visitedLandmarks);
  const discoveredIds = useInteractionStore((s) => s.discoveredIds);

  const isMapOpen = useUiStore((s) => s.isMapOpen);
  const isSettingsOpen = useUiStore((s) => s.isSettingsOpen);
  const audioEnabled = useUiStore((s) => s.audioEnabled);

  const isTouch = useIsTouchDevice();

  const world = getWorldById(worldId);
  const hoveredInteraction = hoveredInteractionId
    ? getInteractionById(hoveredInteractionId)
    : undefined;

  const discoveredCount = SEIREITEI_LANDMARKS.filter(
    (landmark) =>
      visitedLandmarks.includes(landmark.id) ||
      discoveredIds.includes(landmark.id) ||
      discoveredIds.includes(landmark.contentId)
  ).length;

  const totalLandmarks = SEIREITEI_LANDMARKS.length;

  const handleSkipCinematic = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useWorldStore.getState().setCameraMode('explore');
    useUiStore.getState().setHasEnteredWorld(true);
  };

  const handleResetView = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useInteractionStore.getState().closeInteraction();
    const worldStore = useWorldStore.getState();
    worldStore.setCameraMode('explore');
    worldStore.setZoomDistance(DEFAULT_ZOOM_DISTANCE);
    worldStore.navigateTo(SEIREITEI_SPAWN_POSITION);
  };

  const handleZoomIn = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useWorldStore.getState().requestZoom(-ZOOM_BUTTON_STEP);
  };

  const handleZoomOut = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useWorldStore.getState().requestZoom(ZOOM_BUTTON_STEP);
  };

  const handleToggleMap = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useUiStore.getState().toggleMap();
  };

  const handleToggleAudio = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    toggleAmbientAudioFromUserGesture();
  };

  const handleToggleSettings = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useUiStore.getState().toggleSettings();
  };

  const handleOpenArchive = (e: React.MouseEvent<HTMLAnchorElement>) => {
    stopCanvasPropagation(e);
    useUiStore.getState().setAppMode('archive');
  };

  // Cinematic Arrival Mode: minimal title whisper + visible Skip Reveal button
  if (cameraMode === 'cinematic') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div
            className="pointer-events-auto border-l-2 border-crimson bg-obsidian/75 px-4 py-2.5 backdrop-blur-md"
            onPointerDown={stopCanvasPropagation}
            onClick={stopCanvasPropagation}
            onTouchStart={stopCanvasPropagation}
          >
            <p className="flex items-baseline gap-2 text-crimson">
              <span className="font-jp text-xs">尸魂界</span>
              <span className="text-white/35">・</span>
              <span className="font-mono-label text-[10px]">
                SEIREITEI APPROACH
              </span>
            </p>
            <p className="mt-0.5 font-heading text-base font-bold tracking-[0.16em] text-white sm:text-lg">
              SEIREITEI —{' '}
              <span className="bleach-brush font-normal">瀞霊廷</span>
            </p>
          </div>

          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onPointerUp={stopCanvasPropagation}
            onTouchStart={stopCanvasPropagation}
            onWheel={stopCanvasPropagation}
            onClick={handleSkipCinematic}
            className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 border border-white/30 bg-obsidian/85 px-4 py-2 font-mono-label text-xs text-white backdrop-blur-md transition-colors hover:border-crimson hover:bg-crimson/20"
          >
            <span>Skip Reveal</span>
            <SkipForward className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          </button>
        </div>

        <div className="mx-auto max-w-md text-center">
          <div className="editorial-hairline mb-3 w-full" />
          <p className="font-mono-label text-[10px] text-ash">
            APPROACHING SEIREIMON — WHITE SOUTHERN GATE
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* TOP BAR */}
      <header className="flex flex-wrap items-start justify-between gap-2.5">
        {/* Top-Left: BLEACH Mark + Current Realm + Live Coordinates */}
        <div
          className="pointer-events-auto editorial-panel flex items-center gap-3 px-3 py-2"
          onPointerDown={stopCanvasPropagation}
          onPointerUp={stopCanvasPropagation}
          onClick={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
        >
          <Link
            href="/"
            onPointerDown={stopCanvasPropagation}
            onClick={stopCanvasPropagation}
            aria-label="Return to BLEACH: Requiem of Souls landing page"
            className="flex min-h-[36px] items-center gap-2 border-r border-border pr-3 text-white transition-colors hover:text-crimson"
          >
            <BleachMark className="h-5 w-5 shrink-0" />
            <span className="bleach-title text-lg leading-none tracking-[0.04em]">
              BLEACH
            </span>
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-heading text-xs font-bold tracking-[0.14em] text-white sm:text-sm">
                {world?.id === 'seireitei' ? 'SEIREITEI' : world?.name ?? 'SEIREITEI'}
              </span>
              <span className="bleach-brush text-xs text-white/80">
                {world?.jpName ?? '瀞霊廷'}
              </span>
              {cameraMode === 'inspection' && (
                <span className="hidden border border-crimson/70 bg-crimson/15 px-1.5 py-0.5 font-mono-label text-[9px] text-white sm:inline-block">
                  INSPECT
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-ash">
              <Compass className="h-3 w-3 text-crimson" aria-hidden="true" />
              <span>
                X {focusPosition[0].toFixed(1)} · Z {focusPosition[2].toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right: Map, Audio, Settings, Archive */}
        <nav
          aria-label="Explore controls"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2"
          onPointerDown={stopCanvasPropagation}
          onPointerUp={stopCanvasPropagation}
          onClick={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
        >
          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleToggleMap}
            aria-pressed={isMapOpen}
            className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-2 font-mono-label text-[11px] backdrop-blur-md transition-colors ${
              isMapOpen
                ? 'border-crimson bg-crimson/20 text-white'
                : 'border-border bg-obsidian/85 text-white hover:border-crimson'
            }`}
          >
            <Map className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            <span>Map</span>
          </button>

          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-2 font-mono-label text-[11px] backdrop-blur-md transition-colors ${
              audioEnabled
                ? 'border-crimson bg-crimson/20 text-white'
                : 'border-border bg-obsidian/85 text-ash hover:border-crimson hover:text-white'
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Audio</span>
          </button>

          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleToggleSettings}
            aria-pressed={isSettingsOpen}
            aria-label="Open visual and audio settings"
            className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-2 font-mono-label text-[11px] backdrop-blur-md transition-colors ${
              isSettingsOpen
                ? 'border-crimson bg-crimson/20 text-white'
                : 'border-border bg-obsidian/85 text-white hover:border-crimson'
            }`}
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-crimson"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <Link
            href="/characters"
            onPointerDown={stopCanvasPropagation}
            onClick={handleOpenArchive}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-border bg-obsidian/85 px-3 py-2 font-mono-label text-[11px] text-white backdrop-blur-md transition-colors hover:border-crimson hover:bg-surface"
          >
            <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            <span>Archive</span>
          </Link>
        </nav>
      </header>

      {/* BOTTOM BAR */}
      <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
        {/* Bottom-Center Contextual Hover Prompt */}
        {hoveredInteraction && !activeInteractionId && (
          <div
            className="pointer-events-none mx-auto mb-1 w-full max-w-sm sm:absolute sm:bottom-1 sm:left-1/2 sm:mb-0 sm:-translate-x-1/2"
            role="status"
            aria-live="polite"
          >
            <div
              className="editorial-panel border-t-2 px-4 py-2.5 text-center shadow-2xl"
              style={{ borderTopColor: hoveredInteraction.accentColor }}
            >
              <div className="flex items-baseline justify-center gap-2">
                <span
                  className="font-mono-label text-[10px]"
                  style={{ color: hoveredInteraction.accentColor }}
                >
                  {INTERACTION_TYPE_META[hoveredInteraction.type].label}
                </span>
                <span className="text-white/35">・</span>
                <span className="font-jp text-xs text-white/80">
                  {hoveredInteraction.jpTitle}
                </span>
              </div>
              <p className="mt-1 font-heading text-sm font-bold tracking-[0.12em] text-white">
                {hoveredInteraction.title}
              </p>
              <p className="mt-0.5 font-mono-label text-[10px] text-ash">
                Click / Tap to inspect
              </p>
            </div>
          </div>
        )}

        {/* Bottom-Left Navigation Hint */}
        <div
          className={`pointer-events-auto editorial-panel max-w-full px-3 py-2 ${
            activeInteractionId ? 'hidden md:block' : 'block'
          }`}
          onPointerDown={stopCanvasPropagation}
          onClick={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
        >
          <p className="font-mono text-[11px] tracking-wide text-ash">
            {isTouch
              ? 'Tap ground to move · Drag to look · Pinch or +/− to zoom'
              : 'Click ground to move · Drag to look · Scroll to zoom'}
          </p>
        </div>

        {/* Bottom-Right: Discoveries Pill + Zoom Controls + Reset View */}
        <div
          className={`pointer-events-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 ${
            activeInteractionId ? 'hidden md:flex' : 'flex'
          }`}
          onPointerDown={stopCanvasPropagation}
          onPointerUp={stopCanvasPropagation}
          onClick={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
        >
          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleToggleMap}
            title="View discovered Seireitei landmarks on the map"
            className="inline-flex min-h-[40px] items-center gap-2 border border-border bg-obsidian/85 px-3 py-2 font-mono-label text-[11px] text-white backdrop-blur-md transition-colors hover:border-crimson"
          >
            <span className="h-1.5 w-1.5 bg-crimson" aria-hidden="true" />
            <span>
              {discoveredCount} / {totalLandmarks} DISCOVERED
            </span>
          </button>

          <div
            className="inline-flex items-center border border-border bg-obsidian/85 backdrop-blur-md"
            role="group"
            aria-label="Camera zoom controls"
          >
            <button
              type="button"
              onPointerDown={stopCanvasPropagation}
              onClick={handleZoomIn}
              disabled={zoomDistance <= MIN_ZOOM_DISTANCE + 0.05}
              aria-label="Zoom in"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border-r border-border text-white transition-colors hover:bg-crimson/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onPointerDown={stopCanvasPropagation}
              onClick={handleZoomOut}
              disabled={zoomDistance >= MAX_ZOOM_DISTANCE - 0.05}
              aria-label="Zoom out"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-white transition-colors hover:bg-crimson/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleResetView}
            aria-label="Reset camera view to Seireitei spawn"
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-border bg-obsidian/85 px-3 py-2 font-mono-label text-[11px] text-white backdrop-blur-md transition-colors hover:border-crimson hover:bg-surface"
          >
            <RotateCcw className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
