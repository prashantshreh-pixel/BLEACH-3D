import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExploreExperience } from '@/components/shell/ExploreExperience';
import { FutureWorldPreview } from '@/components/shell/FutureWorldPreview';
import { WORLDS, getWorldById } from '@/data';

interface ExploreWorldPageProps {
  params: Promise<{ world: string }>;
}

export function generateStaticParams() {
  return WORLDS.map((w) => ({ world: w.id }));
}

export async function generateMetadata({
  params,
}: ExploreWorldPageProps): Promise<Metadata> {
  const { world: worldSlug } = await params;
  const world = getWorldById(worldSlug);

  if (!world) {
    return { title: 'Realm Not Found' };
  }

  const suffix =
    world.status === 'available'
      ? 'Interactive 3D Realm'
      : world.status === 'preview'
        ? 'Editorial Realm Preview'
        : 'Locked Expansion Realm';

  return {
    title: `${world.name} — ${suffix}`,
    description: world.description,
  };
}

export default async function ExploreWorldPage({
  params,
}: ExploreWorldPageProps) {
  const { world: worldSlug } = await params;
  const world = getWorldById(worldSlug);

  if (!world) {
    notFound();
  }

  if (world.status === 'available') {
    return <ExploreExperience worldId={world.id} />;
  }

  return <FutureWorldPreview world={world} />;
}
