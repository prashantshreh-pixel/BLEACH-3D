import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Layers,
  PauseCircle,
  Scale,
  Sparkles,
} from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { WORLDS } from '@/data';
import { getLocationHref } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'About & Legal Notice',
  description:
    'Mission, active 3D scroll showcase and editorial archive overview, realm index, procedural asset provenance, and unofficial fan project disclaimer for BLEACH: Requiem of Souls.',
};

export default function AboutPage() {
  return (
    <ArchiveShell>
      <header className="mb-10 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          SYSTEM DOSSIER // 概要・構成・法務
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          ABOUT REQUIEM OF SOULS
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          A 3D scroll-driven visual tribute and dark editorial archive crafted
          around the stark white-plaster, obsidian, and restrained crimson
          visual grammar of Soul Society.
        </p>
      </header>

      <div className="space-y-10">
        {/* 1. Mission & Design Philosophy */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <p className="font-mono-label text-[10px] text-crimson">
            01 // MISSION &amp; EXPERIENCE ARCHITECTURE
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            TWO PILLARS OF THE EXPERIENCE
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between border border-border bg-void/70 p-5">
              <div>
                <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>3D SCROLL SHOWCASE (/)</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ash">
                  Scroll through four choreographed WebGL acts—opening with the
                  blood-crimson silhouette stage and volumetric 3D lightning,
                  passing through the white stone corridor of Seireimon,
                  sweeping across the Sanctuary of Blades, and attuning the live
                  Senkaimon portal across five realms.
                </p>
              </div>
              <Link
                href="/"
                className="mt-4 inline-flex items-center gap-1.5 font-mono-label text-[10px] text-crimson hover:underline"
              >
                <span>Return to 3D Showcase</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-col justify-between border border-border bg-void/70 p-5">
              <div>
                <div className="flex items-center gap-2 font-mono-label text-[10px] text-white">
                  <BookOpen
                    className="h-4 w-4 text-crimson"
                    aria-hidden="true"
                  />
                  <span>EDITORIAL ARCHIVE (NO WEBGL REQUIRED)</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ash">
                  Every character profile, Zanpakuto release dossier, Seireitei
                  architectural breakdown, and lore chronicle is available as a
                  fast, responsive, server-rendered dark editorial archive—ideal
                  for reading smoothly on any device.
                </p>
              </div>
              <Link
                href="/characters"
                className="mt-4 inline-flex items-center gap-1.5 font-mono-label text-[10px] text-white hover:text-crimson"
              >
                <span>Open Character Archive</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Interactive Exploration Status */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
            <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>02 // INTERACTIVE 3D EXPLORATION STATUS</span>
          </div>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            SEIREITEI WALKTHROUGH PAUSED FOR NOW
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ash">
            The standalone interactive 3D Seireitei courtyard walkthrough has
            been paused for now while the project focuses on refining the 4-act
            scroll-driven 3D Showcase and expanding the Editorial Archive of
            Captains, Zanpakuto, architectural dossiers, and Soul Society
            chronicles.
          </p>
        </section>

        {/* 3. Realms Index */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>03 // REALMS OF THE SOUL CYCLE</span>
          </div>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            FIVE INDEXED DIMENSIONS
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ash sm:text-sm">
            Built with Next.js App Router, React Three Fiber, Three.js, Zustand,
            and Zod-validated lore schemas. Seireitei architectural dossiers are
            active in the archive alongside indexed profiles for the surrounding
            realms.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WORLDS.map((world) => {
              const isPrimaryRealm = world.id === 'seireitei';
              return (
                <Link
                  key={world.id}
                  href={
                    isPrimaryRealm
                      ? getLocationHref('seireimon-gate')
                      : '/locations'
                  }
                  className="flex flex-col justify-between border border-border bg-void/80 p-4 transition-colors hover:border-crimson"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm tracking-[0.1em] text-white">
                        {world.name.split(' — ')[0]}
                      </p>
                      <p className="font-jp text-xs text-ash">{world.jpName}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center border px-2 py-0.5 font-mono-label text-[9px] leading-none tracking-[0.14em] ${
                        isPrimaryRealm
                          ? 'border-crimson/80 bg-crimson/15 text-white'
                          : 'border-border bg-obsidian/80 text-ash'
                      }`}
                    >
                      {isPrimaryRealm ? 'ARCHIVE ACTIVE' : 'REALM DOSSIER'}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-ash">{world.tagline}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Asset Provenance & Legal Notice */}
        <section className="border border-crimson/50 bg-obsidian p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>04 // ASSET PROVENANCE &amp; UNOFFICIAL FAN PROJECT NOTICE</span>
          </div>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            ORIGINAL CRAFT &amp; IP ATTRIBUTION
          </h2>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-ash">
            <p>
              <strong className="text-white">
                Unofficial Non-Commercial Fan Tribute:
              </strong>{' '}
              <em>BLEACH: Requiem of Souls</em> is an independent,
              non-commercial visual showcase and lore archive created strictly
              for community appreciation, educational craft, and technical
              demonstration. It is not affiliated with, endorsed by, or
              sponsored by any rights holder.
            </p>
            <p>
              <strong className="text-white">Intellectual Property:</strong>{' '}
              <em>BLEACH</em>, its characters, factions, locations, Zanpakuto
              terminology, and universe lore remain the sole intellectual
              property of <strong className="text-white">Tite Kubo</strong>,{' '}
              <strong className="text-white">Shueisha</strong>,{' '}
              <strong className="text-white">TV Tokyo</strong>,{' '}
              <strong className="text-white">dentsu</strong>, and{' '}
              <strong className="text-white">Pierrot</strong>.
            </p>
            <div className="border border-border bg-void/80 p-4 text-xs">
              <strong className="text-white">100% Clean Asset Policy:</strong>{' '}
              Zero ripped game meshes, zero anime stills, zero manga scans, and
              zero copyrighted audio tracks are redistributed in this project.
              All 3D showcase geometry, custom shaders, procedural textures,
              vector sigils, and editorial dossiers are original project works.
            </div>
          </div>
        </section>
      </div>
    </ArchiveShell>
  );
}
