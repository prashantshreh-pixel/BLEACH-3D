'use client';

import { useEffect } from 'react';
import { useInteractionStore, useUiStore } from '@/stores';

/**
 * Safely hydrates persisted UI preferences and landmark discoveries
 * on client mount without causing SSR hydration mismatches.
 */
export function useHydrateStores(): void {
  useEffect(() => {
    useUiStore.getState().hydrateFromStorage();
    useInteractionStore.getState().hydrateFromStorage();
  }, []);
}
