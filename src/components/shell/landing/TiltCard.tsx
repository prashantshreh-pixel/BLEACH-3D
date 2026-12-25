'use client';

import { useEffect, useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react';

export interface TiltCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: ReactNode;
  accentColor?: string;
  maxTiltDeg?: number;
  disabled?: boolean;
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length !== 6) {
    return `rgba(181, 18, 36, ${alpha})`;
  }
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(181, 18, 36, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Reusable 3D pointer-tracked perspective tilt card.
 * Updates transform and specular highlight directly via DOM refs for zero
 * React re-renders during pointer movement, and automatically disables itself
 * on touch input or when reduced motion is enabled.
 */
export function TiltCard({
  children,
  accentColor = '#B51224',
  maxTiltDeg = 6.5,
  disabled = false,
  className = '',
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!disabled) return;
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (card) {
      card.style.transform = '';
    }
    if (sheen) {
      sheen.style.opacity = '0';
    }
  }, [disabled]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (disabled || e.pointerType === 'touch') return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = Math.max(-0.5, Math.min(0.5, px - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, py - 0.5));

    const rotateY = nx * maxTiltDeg * 2;
    const rotateX = -ny * maxTiltDeg * 2;

    card.style.transition = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)';
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;

    const sheen = sheenRef.current;
    if (sheen) {
      const gx = (px * 100).toFixed(1);
      const gy = (py * 100).toFixed(1);
      sheen.style.opacity = '1';
      sheen.style.background = `radial-gradient(280px circle at ${gx}% ${gy}%, rgba(245, 245, 245, 0.11), ${hexToRgba(accentColor, 0.18)} 38%, transparent 72%)`;
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    const card = cardRef.current;
    if (card) {
      card.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      card.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    }
    const sheen = sheenRef.current;
    if (sheen) {
      sheen.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative [transform-style:preserve-3d] will-change-transform ${className}`}
      style={style}
      {...rest}
    >
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}
