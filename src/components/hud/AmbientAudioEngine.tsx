'use client';

import { useEffect } from 'react';
import { ambientAudioEngine } from '@/lib/audio';
import { useUiStore } from '@/stores';

/**
 * Toggles procedural Web Audio ambience directly inside a user click gesture
 * so AudioContext creation/resumption satisfies browser autoplay policies.
 */
export function toggleAmbientAudioFromUserGesture(): void {
  const { audioEnabled, audioVolume, setAudioEnabled } = useUiStore.getState();
  const next = !audioEnabled;

  if (next) {
    ambientAudioEngine.enableFromUserGesture(audioVolume);
  } else {
    ambientAudioEngine.disable();
  }

  setAudioEnabled(next);
}

/**
 * Headless Web Audio bridge mounted inside ExploreExperience.
 * Never auto-starts audio on mount; smoothly syncs volume and disposes on unmount.
 */
export function AmbientAudioEngine() {
  const audioEnabled = useUiStore((s) => s.audioEnabled);
  const audioVolume = useUiStore((s) => s.audioVolume);
  const hydrated = useUiStore((s) => s.hydrated);

  // Enforce muted-by-default on fresh page load until explicit user toggle click
  useEffect(() => {
    if (!hydrated) return;
    if (audioEnabled && !ambientAudioEngine.hasUserAuthorization()) {
      useUiStore.getState().setAudioEnabled(false);
    }
  }, [hydrated, audioEnabled]);

  // Smoothly update gain whenever volume slider changes
  useEffect(() => {
    ambientAudioEngine.setVolume(audioVolume);
  }, [audioVolume]);

  // Ensure audio suspends whenever store switches audioEnabled -> false
  useEffect(() => {
    if (!audioEnabled) {
      ambientAudioEngine.disable();
    }
  }, [audioEnabled]);

  // Clean up Web Audio nodes cleanly when leaving Explore mode
  useEffect(() => {
    return () => {
      ambientAudioEngine.dispose();
    };
  }, []);

  return null;
}
