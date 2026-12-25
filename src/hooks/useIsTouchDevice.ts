'use client';

import { useEffect, useState } from 'react';

/**
 * Detects whether the active pointer environment is touch-first (mobile / tablet)
 * so HUD navigation hints display accurate tap/pinch instructions.
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(pointer: coarse)');
    const compute = () => {
      setIsTouch(mediaQuery.matches || navigator.maxTouchPoints > 0);
    };

    compute();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', compute);
      return () => mediaQuery.removeEventListener('change', compute);
    }
  }, []);

  return isTouch;
}
