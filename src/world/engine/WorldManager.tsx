'use client';

import type { JSX } from 'react';
import { CameraManager } from './CameraManager';
import { WorldRefsProvider } from './WorldRefsContext';
import { SeireiteiLighting } from '@/world/lighting/SeireiteiLighting';
import { SeireiteiScene } from '@/world/scenes/Seireitei/SeireiteiScene';
import { ReiatsuParticles } from '@/world/effects/ReiatsuParticles';
import { PointAndClickController } from '@/world/navigation/PointAndClickController';
import { InteractionManager } from '@/world/interactions/InteractionManager';

export interface WorldManagerProps {
  worldId?: string;
}

/**
 * Composes the complete 3D Seireitei scene graph: lighting, architecture,
 * spiritual particles, single-owner camera manager, mouse/touch point-and-click
 * navigation, and interactive landmark hotspots.
 */
export function WorldManager({ worldId = 'seireitei' }: WorldManagerProps): JSX.Element {
  return (
    <WorldRefsProvider>
      <SeireiteiLighting />
      <SeireiteiScene />
      <ReiatsuParticles />
      <CameraManager />
      <PointAndClickController />
      <InteractionManager worldId={worldId} />
    </WorldRefsProvider>
  );
}
