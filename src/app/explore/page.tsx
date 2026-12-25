import type { Metadata } from 'next';
import { ExploreExperience } from '@/components/shell/ExploreExperience';

export const metadata: Metadata = {
  title: 'Explore Seireitei (3D)',
  description:
    'Interactive 3D exploration of Seireitei — Court of Pure Souls, featuring Seireimon Gate, First Division Hall, Senbonzakura Blade Shrine, and Sokyoku Overlook.',
};

export default function ExploreRootPage() {
  return <ExploreExperience worldId="seireitei" />;
}
