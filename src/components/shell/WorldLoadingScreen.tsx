'use client';

import { BleachMark } from '@/components/ui/BleachMark';

interface WorldLoadingScreenProps {
  message?: string;
  progress?: number;
}

export function WorldLoadingScreen({
  message = 'ENTERING SEIREITEI REALM',
  progress,
}: WorldLoadingScreenProps) {
  const clampedProgress =
    typeof progress === 'number'
      ? Math.min(100, Math.max(0, Math.round(progress)))
      : null;

  return (
    <div
      className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-void px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(181, 18, 36, 0.14) 0%, rgba(7, 7, 7, 0.96) 62%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <BleachMark className="h-11 w-11 text-white" />

        <p className="mt-5 font-mono-label text-[11px] text-crimson">
          {message}
        </p>

        <h2 className="mt-2 font-display text-4xl tracking-[0.14em] text-white sm:text-5xl">
          SEIREITEI
        </h2>

        <p className="mt-1 font-jp text-sm tracking-[0.25em] text-ash">
          尸魂界・瀞霊廷
        </p>

        <div className="mt-6 h-[2px] w-56 overflow-hidden bg-border">
          {clampedProgress !== null ? (
            <div
              className="h-full bg-crimson transition-[width] duration-300"
              style={{ width: `${Math.max(12, clampedProgress)}%` }}
            />
          ) : (
            <div className="h-full w-2/5 animate-pulse bg-crimson" />
          )}
        </div>

        {clampedProgress !== null && (
          <p className="mt-2 font-mono text-[11px] text-ash">
            {clampedProgress}%
          </p>
        )}
      </div>
    </div>
  );
}
