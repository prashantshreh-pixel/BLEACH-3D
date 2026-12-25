import { Lock } from 'lucide-react';
import { WORLD_STATUS_META } from '@/lib/routes';
import type { WorldStatus } from '@/types';

interface StatusBadgeProps {
  status: WorldStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const meta = WORLD_STATUS_META[status];

  const styles: Record<WorldStatus, string> = {
    available:
      'border-crimson/80 bg-crimson/15 text-white',
    preview:
      'border-white/30 bg-white/5 text-white',
    locked:
      'border-border bg-obsidian/80 text-ash',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono-label text-[10px] leading-none tracking-[0.16em] ${styles[status]} ${className}`}
    >
      {status === 'available' && (
        <span className="h-1.5 w-1.5 bg-crimson" aria-hidden="true" />
      )}
      {status === 'locked' && (
        <Lock className="h-2.5 w-2.5 text-ash" aria-hidden="true" />
      )}
      {meta.label}
    </span>
  );
}
