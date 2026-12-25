'use client';

import { useMemo, type JSX } from 'react';
import { getInteractionsForWorld } from '@/data/interactions';
import { InteractionTarget } from './InteractionTarget';

export interface InteractionManagerProps {
  worldId?: string;
}

/**
 * Renders all WorldInteraction hotspots for the active 3D realm.
 */
export function InteractionManager({
  worldId = 'seireitei',
}: InteractionManagerProps): JSX.Element {
  const interactions = useMemo(() => getInteractionsForWorld(worldId), [worldId]);

  return (
    <group name={`interaction-manager-${worldId}`}>
      {interactions.map((interaction) => (
        <InteractionTarget key={interaction.id} interaction={interaction} />
      ))}
    </group>
  );
}
