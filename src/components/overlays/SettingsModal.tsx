'use client';

import { useState } from 'react';
import {
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { toggleAmbientAudioFromUserGesture } from '@/components/hud/AmbientAudioEngine';
import { SEIREITEI_LANDMARKS } from '@/data';
import { stopCanvasPropagation } from '@/lib/routes';
import { useInteractionStore, useUiStore } from '@/stores';
import type { QualityPreset } from '@/types';

const QUALITY_OPTIONS: Array<{
  id: QualityPreset;
  title: string;
  spec: string;
  description: string;
}> = [
  {
    id: 'cinematic',
    title: 'Cinematic',
    spec: 'DPR up to 2.0 · Soft Shadows · Full Particles',
    description:
      'Maximum architectural sharpness, full sakura petal drift, and moonlight shadows for desktop GPUs.',
  },
  {
    id: 'balanced',
    title: 'Balanced',
    spec: 'DPR up to 1.5 · Standard Shadows · Moderate Particles',
    description:
      'Recommended default balancing crisp Sekkiseki geometry with fluid 60 FPS interaction.',
  },
  {
    id: 'performance',
    title: 'Performance',
    spec: 'DPR 1.0 · No Shadows · Minimal Particles',
    description:
      'Prioritizes thermal efficiency and smooth navigation on mobile devices and integrated graphics.',
  },
];

export function SettingsModal() {
  const isSettingsOpen = useUiStore((s) => s.isSettingsOpen);
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const audioEnabled = useUiStore((s) => s.audioEnabled);
  const audioVolume = useUiStore((s) => s.audioVolume);

  const visitedLandmarks = useInteractionStore((s) => s.visitedLandmarks);
  const discoveredIds = useInteractionStore((s) => s.discoveredIds);

  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isSettingsOpen) return null;

  const discoveredCount = SEIREITEI_LANDMARKS.filter(
    (l) =>
      visitedLandmarks.includes(l.id) ||
      discoveredIds.includes(l.id) ||
      discoveredIds.includes(l.contentId)
  ).length;

  const handleClose = (e: React.MouseEvent) => {
    stopCanvasPropagation(e);
    setConfirmingReset(false);
    useUiStore.getState().setSettingsOpen(false);
  };

  const handleResetDiscoveries = (e: React.MouseEvent) => {
    stopCanvasPropagation(e);
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    useInteractionStore.getState().resetProgress();
    setConfirmingReset(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visual, motion, and audio settings"
      onPointerDown={stopCanvasPropagation}
      onPointerUp={stopCanvasPropagation}
      onClick={handleClose}
      onWheel={stopCanvasPropagation}
      onTouchStart={stopCanvasPropagation}
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onPointerDown={stopCanvasPropagation}
        onClick={stopCanvasPropagation}
        className="flex max-h-[90vh] w-full max-w-xl flex-col border border-border bg-obsidian shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <SlidersHorizontal
              className="h-5 w-5 text-crimson"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-2xl leading-none tracking-[0.12em] text-white">
                EXPERIENCE SETTINGS
              </h2>
              <p className="mt-1 font-mono-label text-[10px] text-ash">
                RENDERING · ACCESSIBILITY · PROCEDURAL AUDIO
              </p>
            </div>
          </div>

          <button
            type="button"
            onPointerDown={stopCanvasPropagation}
            onClick={handleClose}
            aria-label="Close Settings"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-border bg-void text-white transition-colors hover:border-crimson hover:bg-crimson/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Quality Preset */}
          <section>
            <div className="mb-2.5 flex items-center gap-2 font-mono-label text-[10px] text-crimson">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D QUALITY PRESET</span>
            </div>
            <div className="space-y-2">
              {QUALITY_OPTIONS.map((option) => {
                const active = qualityPreset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onPointerDown={stopCanvasPropagation}
                    onClick={(e) => {
                      stopCanvasPropagation(e);
                      useUiStore.getState().setQualityPreset(option.id);
                    }}
                    aria-pressed={active}
                    className={`w-full border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-crimson bg-crimson/12'
                        : 'border-border bg-void/70 hover:border-white/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-heading text-sm tracking-[0.12em] text-white uppercase">
                        {option.title}
                      </span>
                      <span className="font-mono text-[10px] text-ash">
                        {option.spec}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ash">{option.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reduced Motion */}
          <section className="flex items-center justify-between gap-4 border-t border-border pt-5">
            <div>
              <h3 className="font-heading text-sm tracking-[0.12em] text-white uppercase">
                Reduced Motion
              </h3>
              <p className="mt-1 text-xs text-ash">
                Minimizes camera drift, particle velocity, and UI transition
                animations. Respects OS preference automatically.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              onPointerDown={stopCanvasPropagation}
              onClick={(e) => {
                stopCanvasPropagation(e);
                useUiStore.getState().toggleReducedMotion();
              }}
              className={`min-h-[40px] min-w-[76px] shrink-0 border px-3 font-mono-label text-[11px] transition-colors ${
                reducedMotion
                  ? 'border-crimson bg-crimson text-white'
                  : 'border-border bg-void text-ash hover:border-white/50 hover:text-white'
              }`}
            >
              {reducedMotion ? 'ON' : 'OFF'}
            </button>
          </section>

          {/* Ambient Audio */}
          <section className="space-y-3 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-heading text-sm tracking-[0.12em] text-white uppercase">
                  Ambient Soundscape
                </h3>
                <p className="mt-1 text-xs text-ash">
                  100% original procedural Web Audio temple-wind and dark
                  harmonic drone. Muted by default until enabled.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={audioEnabled}
                onPointerDown={stopCanvasPropagation}
                onClick={(e) => {
                  stopCanvasPropagation(e);
                  toggleAmbientAudioFromUserGesture();
                }}
                className={`inline-flex min-h-[40px] min-w-[76px] shrink-0 items-center justify-center gap-1.5 border px-3 font-mono-label text-[11px] transition-colors ${
                  audioEnabled
                    ? 'border-crimson bg-crimson text-white'
                    : 'border-border bg-void text-ash hover:border-white/50 hover:text-white'
                }`}
              >
                {audioEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{audioEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="border border-border bg-void/70 p-3.5">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
                <label htmlFor="ambient-volume-slider" className="text-ash">
                  MASTER VOLUME
                </label>
                <span className="text-white">
                  {Math.round(audioVolume * 100)}%
                </span>
              </div>
              <input
                id="ambient-volume-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(audioVolume * 100)}
                onPointerDown={stopCanvasPropagation}
                onChange={(e) => {
                  useUiStore
                    .getState()
                    .setAudioVolume(Number(e.target.value) / 100);
                }}
                className="h-2 w-full cursor-pointer accent-crimson"
              />
            </div>
          </section>

          {/* Local Discoveries Reset */}
          <section className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <div>
              <h3 className="font-heading text-sm tracking-[0.12em] text-white uppercase">
                Local Discoveries
              </h3>
              <p className="mt-1 text-xs text-ash">
                {discoveredCount} / {SEIREITEI_LANDMARKS.length} Seireitei
                landmarks recorded in local browser storage.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {confirmingReset && (
                <button
                  type="button"
                  onPointerDown={stopCanvasPropagation}
                  onClick={(e) => {
                    stopCanvasPropagation(e);
                    setConfirmingReset(false);
                  }}
                  className="min-h-[40px] border border-border bg-void px-3 font-mono-label text-[10px] text-ash hover:text-white"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onPointerDown={stopCanvasPropagation}
                onClick={handleResetDiscoveries}
                className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 font-mono-label text-[10px] transition-colors ${
                  confirmingReset
                    ? 'border-crimson bg-crimson text-white'
                    : 'border-border bg-void text-white hover:border-crimson'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {confirmingReset
                    ? 'Confirm Clear Progress'
                    : 'Reset Local Discoveries'}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
