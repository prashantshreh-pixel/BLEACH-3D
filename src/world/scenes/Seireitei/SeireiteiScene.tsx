'use client';

import type { JSX } from 'react';
import { SeireiteiGround } from './SeireiteiGround';
import { SeireiteiWallsAndGates } from './SeireiteiWallsAndGates';
import { SeireiteiLandmarks } from './SeireiteiLandmarks';
import { SeireiteiPropsAndSkyline } from './SeireiteiPropsAndSkyline';

/**
 * Modular Stylized Seireitei Scene Assembly.
 * All architecture, collision bounds, and landmark positions derive strictly
 * from `src/data/seireitei-layout.ts` and `src/data/interactions.ts`.
 */
export function SeireiteiScene(): JSX.Element {
  return (
    <group name="seireitei-scene">
      <SeireiteiGround />
      <SeireiteiWallsAndGates />
      <SeireiteiLandmarks />
      <SeireiteiPropsAndSkyline />
    </group>
  );
}
