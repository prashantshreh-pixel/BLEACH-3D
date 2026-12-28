'use client';

import { SkipForward } from 'lucide-react';
import { BleachMark } from '@/components/ui/BleachMark';

interface OpeningCurtainProps {
  fading: boolean;
  onSkip: () => void;
}

/**
 * Brief (~0.9s) skippable opening title curtain that lifts smoothly to reveal
 * the live 3D moonlit Seireitei scene. Bypassed instantly under reduced motion.
 */
export function OpeningCurtain({ fading, onSkip }: OpeningCurtainProps) {
  return (
    <div
      role="dialog"
      aria-label="Opening title sequence"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-void px-6 text-center transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onSkip}
        className="fixed top-5 right-5 inline-flex min-h-[44px] items-center gap-2 border border-white/30 bg-obsidian/90 px-4 py-2 font-mono-label text-xs text-white transition-colors hover:border-crimson hover:bg-crimson/20"
      >
        <span>Skip</span>
        <SkipForward className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
      </button>

      <div className="flex flex-col items-center">
        <BleachMark className="h-12 w-12 text-white" />
        <p className="bleach-brush mt-5 text-lg tracking-[0.34em] text-white/90 sm:text-xl">
          死神・魂の鎮魂歌
        </p>
        <div className="bleach-slash my-4 w-56" />
        <p className="bleach-title text-4xl tracking-[0.06em] text-white sm:text-6xl">
          BLEACH
        </p>
        <p className="bleach-serif mt-2.5 text-xs font-bold tracking-[0.34em] text-crimson uppercase sm:text-sm">
          REQUIEM OF SOULS
        </p>
      </div>
    </div>
  );
}
