import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookOpen,
  Compass,
  Layers,
  MousePointerClick,
  Scale,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { WORLDS } from '@/data';
import { getExploreWorldHref } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'About, Controls & Legal Notice',
  description:
    'Mission, desktop & touch controls guide, realm roadmap, procedural asset provenance, and unofficial fan project disclaimer for BLEACH: Requiem of Souls.',
};

export default function AboutPage() {
  return (
    <ArchiveShell>
      <header className="mb-10 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          SYSTEM DOSSIER // 概要・操作・法務
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          ABOUT REQUIEM OF SOULS
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          An interactive 3D architectural tribute and dark editorial archive
          crafted around the stark white-plaster, obsidian, and restrained
          crimson visual grammar of Soul Society.
        </p>
      </header>

      <div className="space-y-10">
        {/* 1. Mission & Design Philosophy */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <p className="font-mono-label text-[10px] text-crimson">
            01 // MISSION & EXPERIENCE ARCHITECTURE
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            TWO SEAMLESS WAYS TO EXPLORE
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border border-border bg-void/70 p-5">
              <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>3D EXPLORE MODE</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ash">
                Navigate an atmospheric, procedural 3D interpretation of
                Seireitei—crossing Seireimon Gate, pausing before the Chronicle
                Stele, examining Senbonzakura’s Blade Shrine, standing beneath
                First Division Taishado Hall, encountering Captain Byakuya
                Kuchiki, and gazing through the Senkaimon toward Sokyoku Hill.
              </p>
            </div>

            <div className="border border-border bg-void/70 p-5">
              <div className="flex items-center gap-2 font-mono-label text-[10px] text-white">
                <BookOpen className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>ARCHIVE MODE (NO WEBGL REQUIRED)</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ash">
                Every character profile, Zanpakuto release dossier, landmark
                architectural breakdown, and lore chronicle is available as a
                fast, responsive, server-rendered dark editorial archive—ideal
                for reading on any device or browser without WebGL.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Mouse & Touch Controls Guide */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <p className="font-mono-label text-[10px] text-crimson">
            02 // ACCESSIBLE CONTROLS (ZERO KEYBOARD REQUIRED)
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            NAVIGATION & INTERACTION GUIDE
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="border border-border bg-void/70 p-5">
              <div className="flex items-center gap-2 font-heading text-sm tracking-[0.14em] text-white uppercase">
                <MousePointerClick
                  className="h-4 w-4 text-crimson"
                  aria-hidden="true"
                />
                <span>Desktop / Mouse Controls</span>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-ash">
                <li>
                  <strong className="text-white">Click Ground:</strong> Move
                  smoothly across the Seireitei courtyard while respecting
                  Sekkiseki walls and plinths.
                </li>
                <li>
                  <strong className="text-white">Click & Drag:</strong> Orbit
                  and look freely around your current focal point.
                </li>
                <li>
                  <strong className="text-white">Scroll Wheel (or + / −):</strong>{' '}
                  Zoom smoothly closer to details or pull back for monumental
                  courtyard framing.
                </li>
                <li>
                  <strong className="text-white">Click Landmarks:</strong> Open
                  the contextual editorial inspection drawer while keeping the
                  3D scene alive beside it.
                </li>
              </ul>
            </div>

            <div className="border border-border bg-void/70 p-5">
              <div className="flex items-center gap-2 font-heading text-sm tracking-[0.14em] text-white uppercase">
                <Smartphone
                  className="h-4 w-4 text-crimson"
                  aria-hidden="true"
                />
                <span>Mobile / Touch Controls</span>
              </div>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-ash">
                <li>
                  <strong className="text-white">Tap Ground:</strong> Guide
                  camera focus cleanly along the courtyard flagstones.
                </li>
                <li>
                  <strong className="text-white">One-Finger Drag:</strong> Look
                  and orbit smoothly without hijacking system gestures.
                </li>
                <li>
                  <strong className="text-white">Pinch or + / − HUD Buttons:</strong>{' '}
                  Dedicated on-screen zoom controls guarantee effortless zoom on
                  every screen size.
                </li>
                <li>
                  <strong className="text-white">Seireitei Map Fast-Travel:</strong>{' '}
                  Open the Map button anytime to tap any of the 6 landmarks and
                  glide straight there.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 3. Architecture & Realm Roadmap */}
        <section className="border border-border bg-obsidian p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>03 // REALM ROADMAP STATUS</span>
          </div>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            MULTI-PHASE WORLD EXPANSION
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ash sm:text-sm">
            Built with Next.js App Router, React Three Fiber, Three.js, Zustand,
            and Zod-validated spatial contracts. Only completed realms are
            badged Explorable; upcoming phases remain transparently marked as
            Preview or Locked.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WORLDS.map((world) => (
              <Link
                key={world.id}
                href={getExploreWorldHref(world.id)}
                className="flex flex-col justify-between border border-border bg-void/80 p-4 transition-colors hover:border-crimson"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm tracking-[0.1em] text-white">
                      {world.name.split(' — ')[0]}
                    </p>
                    <p className="font-jp text-xs text-ash">{world.jpName}</p>
                  </div>
                  <StatusBadge status={world.status} />
                </div>
                <p className="mt-2.5 text-xs text-ash">{world.tagline}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Asset Provenance & Legal Notice */}
        <section className="border border-crimson/50 bg-obsidian p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>04 // ASSET PROVENANCE & UNOFFICIAL FAN PROJECT NOTICE</span>
          </div>
          <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
            ORIGINAL PROCEDURAL CRAFT & IP ATTRIBUTION
          </h2>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-ash">
            <p>
              <strong className="text-white">
                Unofficial Non-Commercial Fan Tribute:
              </strong>{' '}
              <em>BLEACH: Requiem of Souls</em> is an independent,
              non-commercial interactive showcase and lore archive created
              strictly for community appreciation, educational craft, and
              technical demonstration. It is not affiliated with, endorsed by,
              or sponsored by any rights holder.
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
            <div className="flex items-start gap-2.5 border border-border bg-void/80 p-4 text-xs">
              <Volume2
                className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
                aria-hidden="true"
              />
              <p>
                <strong className="text-white">100% Clean Asset Policy:</strong>{' '}
                Zero ripped game meshes, zero anime stills, zero manga scans,
                and zero copyrighted audio tracks are used anywhere in this
                project. All Seireitei 3D architecture, instanced particles,
                vector sigils, and the optional Web Audio temple-wind soundscape
                are generated procedurally in code.
              </p>
            </div>
          </div>
        </section>
      </div>
    </ArchiveShell>
  );
}
