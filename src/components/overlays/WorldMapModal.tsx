'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Compass,
  Globe2,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  SEIREITEI_LANDMARKS,
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_OBSTACLES,
  WORLDS,
} from '@/data';
import {
  INTERACTION_TYPE_META,
  getExploreWorldHref,
  stopCanvasPropagation,
} from '@/lib/routes';
import { useInteractionStore, useUiStore, useWorldStore } from '@/stores';

type MapTab = 'seireitei' | 'realms';

export function WorldMapModal() {
  const isMapOpen = useUiStore((s) => s.isMapOpen);
  const focusPosition = useWorldStore((s) => s.focusPosition);
  const desiredDestination = useWorldStore((s) => s.desiredDestination);
  const selectedLandmarkId = useWorldStore((s) => s.selectedLandmarkId);
  const visitedLandmarks = useInteractionStore((s) => s.visitedLandmarks);
  const discoveredIds = useInteractionStore((s) => s.discoveredIds);

  const [activeTab, setActiveTab] = useState<MapTab>('seireitei');
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(
    null
  );

  if (!isMapOpen) return null;

  const isLandmarkDiscovered = (id: string, contentId: string) =>
    visitedLandmarks.includes(id) ||
    discoveredIds.includes(id) ||
    discoveredIds.includes(contentId);

  const discoveredCount = SEIREITEI_LANDMARKS.filter((l) =>
    isLandmarkDiscovered(l.id, l.contentId)
  ).length;

  const handleClose = (e: React.MouseEvent) => {
    stopCanvasPropagation(e);
    useUiStore.getState().setMapOpen(false);
  };

  const handleJumpToLandmark = (
    e: React.MouseEvent,
    landmarkId: string
  ) => {
    stopCanvasPropagation(e);
    useInteractionStore.getState().closeInteraction();
    useWorldStore.getState().jumpToLandmark(landmarkId);
    useUiStore.getState().setHasEnteredWorld(true);
    useUiStore.getState().setMapOpen(false);
  };

  const navWidth = SEIREITEI_NAV_BOUNDS.maxX - SEIREITEI_NAV_BOUNDS.minX;
  const navDepth = SEIREITEI_NAV_BOUNDS.maxZ - SEIREITEI_NAV_BOUNDS.minZ;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seireitei World Map and Realms"
      onPointerDown={stopCanvasPropagation}
      onPointerUp={stopCanvasPropagation}
      onClick={handleClose}
      onWheel={stopCanvasPropagation}
      onTouchStart={stopCanvasPropagation}
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onPointerDown={stopCanvasPropagation}
        onClick={stopCanvasPropagation}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col border border-border bg-obsidian shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <Compass className="h-5 w-5 text-crimson" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl leading-none tracking-[0.12em] text-white sm:text-3xl">
                REALM ATLAS // SEIREITEI
              </h2>
              <p className="mt-1 font-mono-label text-[10px] text-ash">
                {discoveredCount} OF {SEIREITEI_LANDMARKS.length} LANDMARKS
                DISCOVERED · CLICK ANY PIN OR ENTRY TO FAST-TRAVEL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex border border-border bg-void"
              role="tablist"
              aria-label="Map views"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'seireitei'}
                onPointerDown={stopCanvasPropagation}
                onClick={(e) => {
                  stopCanvasPropagation(e);
                  setActiveTab('seireitei');
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
                  activeTab === 'seireitei'
                    ? 'bg-crimson text-white'
                    : 'text-ash hover:text-white'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Seireitei Map</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'realms'}
                onPointerDown={stopCanvasPropagation}
                onClick={(e) => {
                  stopCanvasPropagation(e);
                  setActiveTab('realms');
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 border-l border-border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
                  activeTab === 'realms'
                    ? 'bg-crimson text-white'
                    : 'text-ash hover:text-white'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Realms</span>
              </button>
            </div>

            <button
              type="button"
              onPointerDown={stopCanvasPropagation}
              onClick={handleClose}
              aria-label="Close World Map"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-border bg-void text-white transition-colors hover:border-crimson hover:bg-crimson/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {activeTab === 'seireitei' ? (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[1.25fr_0.95fr]">
            {/* Left: Architectural SVG Schematic */}
            <div className="flex flex-col justify-between border-b border-border bg-void p-4 sm:p-6 lg:border-r lg:border-b-0">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-ash">
                <span>SCALE: 1 UNIT = 1 METER (-Z NORTH)</span>
                <span className="text-white">
                  POS X {focusPosition[0].toFixed(1)} · Z{' '}
                  {focusPosition[2].toFixed(1)}
                </span>
              </div>

              <div className="relative mx-auto w-full max-w-[520px] border border-border bg-[#0A0A0A] p-2">
                <svg
                  viewBox="-42 -41 84 82"
                  className="h-auto w-full select-none"
                  role="img"
                  aria-label="Architectural map of Seireitei Courtyard"
                >
                  {/* Subtle 10m Architectural Grid */}
                  {[-30, -20, -10, 0, 10, 20, 30].map((coord) => (
                    <g key={coord} stroke="#1D1D1D" strokeWidth="0.22">
                      <line x1={coord} y1={-36} x2={coord} y2={36} />
                      <line x1={-38} y1={coord} x2={38} y2={coord} />
                    </g>
                  ))}

                  {/* Navigable Floor Area */}
                  <rect
                    x={SEIREITEI_NAV_BOUNDS.minX}
                    y={SEIREITEI_NAV_BOUNDS.minZ}
                    width={navWidth}
                    height={navDepth}
                    fill="#111111"
                    stroke="#2A2A2A"
                    strokeWidth="0.35"
                  />

                  {/* Central North-South Imperial Avenue & Cross Court */}
                  <rect
                    x={-5}
                    y={-11}
                    width={10}
                    height={45}
                    fill="#181818"
                    stroke="#2D2D2D"
                    strokeWidth="0.25"
                  />
                  <line
                    x1={0}
                    y1={-11}
                    x2={0}
                    y2={34}
                    stroke="#B51224"
                    strokeOpacity="0.35"
                    strokeDasharray="1.2 1.2"
                    strokeWidth="0.3"
                  />
                  <rect
                    x={-22}
                    y={-2}
                    width={44}
                    height={7}
                    fill="#151515"
                    opacity="0.7"
                  />

                  {/* Seireimon Archway Opening Marker (x: -5..5, z: 12.5..15.5) */}
                  <rect
                    x={-5}
                    y={12.5}
                    width={10}
                    height={3}
                    fill="none"
                    stroke="#F5F5F5"
                    strokeDasharray="0.9 0.7"
                    strokeWidth="0.35"
                  />

                  {/* Canonical SEIREITEI_OBSTACLES */}
                  {SEIREITEI_OBSTACLES.map((box) => {
                    const width = box.maxX - box.minX;
                    const height = box.maxZ - box.minZ;
                    const fill =
                      box.category === 'building'
                        ? '#241417'
                        : box.category === 'wall'
                          ? '#D4D4D4'
                          : box.category === 'gate-pillar'
                            ? '#5E131D'
                            : '#2B2B2B';
                    const stroke =
                      box.category === 'building' ||
                      box.category === 'gate-pillar'
                        ? '#B51224'
                        : '#666666';

                    return (
                      <rect
                        key={box.id}
                        x={box.minX}
                        y={box.minZ}
                        width={width}
                        height={height}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={box.category === 'building' ? 0.55 : 0.3}
                      />
                    );
                  })}

                  {/* First Division Roof Ridge Accent */}
                  <line
                    x1={-6}
                    y1={-15.5}
                    x2={6}
                    y2={-15.5}
                    stroke="#F5F5F5"
                    strokeWidth="0.35"
                  />

                  {/* Cardinal Compass Labels */}
                  <text
                    x={0}
                    y={-37.6}
                    textAnchor="middle"
                    fill="#F5F5F5"
                    fontSize="2.7"
                    fontFamily="monospace"
                  >
                    N · 北
                  </text>
                  <text
                    x={0}
                    y={39.4}
                    textAnchor="middle"
                    fill="#A0A0A0"
                    fontSize="2.5"
                    fontFamily="monospace"
                  >
                    S · 南 (SPAWN)
                  </text>
                  <text
                    x={-40.2}
                    y={0.8}
                    textAnchor="middle"
                    fill="#A0A0A0"
                    fontSize="2.5"
                    fontFamily="monospace"
                  >
                    W
                  </text>
                  <text
                    x={40.2}
                    y={0.8}
                    textAnchor="middle"
                    fill="#A0A0A0"
                    fontSize="2.5"
                    fontFamily="monospace"
                  >
                    E
                  </text>

                  {/* Desired Destination Line (if moving) */}
                  {desiredDestination && (
                    <line
                      x1={focusPosition[0]}
                      y1={focusPosition[2]}
                      x2={desiredDestination[0]}
                      y2={desiredDestination[2]}
                      stroke="#B51224"
                      strokeDasharray="1 1"
                      strokeWidth="0.35"
                    />
                  )}

                  {/* Clickable Landmark Pins */}
                  {SEIREITEI_LANDMARKS.map((landmark) => {
                    const discovered = isLandmarkDiscovered(
                      landmark.id,
                      landmark.contentId
                    );
                    const isHovered = hoveredLandmarkId === landmark.id;
                    const isSelected = selectedLandmarkId === landmark.id;
                    const [lx, , lz] = landmark.position;

                    return (
                      <g
                        key={landmark.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Fast travel to ${landmark.title}`}
                        className="cursor-pointer outline-none"
                        onPointerEnter={() => setHoveredLandmarkId(landmark.id)}
                        onPointerLeave={() => setHoveredLandmarkId(null)}
                        onClick={(e) => handleJumpToLandmark(e, landmark.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            useInteractionStore.getState().closeInteraction();
                            useWorldStore.getState().jumpToLandmark(landmark.id);
                            useUiStore.getState().setHasEnteredWorld(true);
                            useUiStore.getState().setMapOpen(false);
                          }
                        }}
                      >
                        <circle
                          cx={lx}
                          cy={lz}
                          r={isHovered || isSelected ? 3.4 : 2.5}
                          fill={discovered ? landmark.mapColor : '#070707'}
                          fillOpacity={discovered ? 0.25 : 0.85}
                          stroke={landmark.mapColor}
                          strokeWidth={isHovered || isSelected ? 0.65 : 0.45}
                        />
                        <circle
                          cx={lx}
                          cy={lz}
                          r={1.05}
                          fill={discovered ? landmark.mapColor : '#F5F5F5'}
                        />
                        <text
                          x={lx}
                          y={lz - 3.6}
                          textAnchor="middle"
                          fill="#F5F5F5"
                          fontSize="2.2"
                          fontFamily="sans-serif"
                          opacity={isHovered || isSelected ? 1 : 0.82}
                        >
                          {landmark.jpTitle.split('・')[0]}
                        </text>
                      </g>
                    );
                  })}

                  {/* Live Visitor Position Reticle */}
                  <g>
                    <circle
                      cx={focusPosition[0]}
                      cy={focusPosition[2]}
                      r={2.3}
                      fill="none"
                      stroke="#B51224"
                      strokeWidth="0.55"
                    />
                    <circle
                      cx={focusPosition[0]}
                      cy={focusPosition[2]}
                      r={0.95}
                      fill="#F5F5F5"
                      stroke="#B51224"
                      strokeWidth="0.35"
                    />
                    <text
                      x={focusPosition[0]}
                      y={focusPosition[2] + 4.4}
                      textAnchor="middle"
                      fill="#B51224"
                      fontSize="2.2"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      YOU
                    </text>
                  </g>
                </svg>
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[10px] text-ash">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-crimson bg-white" />
                  Visitor Position
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 border border-border bg-[#D4D4D4]" />
                  Sekkiseki Wall
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 border border-crimson bg-[#241417]" />
                  First Division Hall
                </span>
              </div>
            </div>

            {/* Right: Mobile-Friendly Clickable Landmark List */}
            <div className="flex flex-col bg-obsidian p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono-label text-[10px] text-crimson">
                  SEIREITEI LANDMARKS ({SEIREITEI_LANDMARKS.length})
                </p>
                <span className="font-mono text-[10px] text-ash">
                  TAP TO JUMP
                </span>
              </div>

              <div className="space-y-2">
                {SEIREITEI_LANDMARKS.map((landmark) => {
                  const discovered = isLandmarkDiscovered(
                    landmark.id,
                    landmark.contentId
                  );
                  const isHighlighted =
                    hoveredLandmarkId === landmark.id ||
                    selectedLandmarkId === landmark.id;

                  return (
                    <button
                      key={landmark.id}
                      type="button"
                      onPointerDown={stopCanvasPropagation}
                      onMouseEnter={() => setHoveredLandmarkId(landmark.id)}
                      onMouseLeave={() => setHoveredLandmarkId(null)}
                      onClick={(e) => handleJumpToLandmark(e, landmark.id)}
                      className={`flex min-h-[60px] w-full items-start justify-between gap-3 border p-3 text-left transition-colors ${
                        isHighlighted
                          ? 'border-crimson bg-surface'
                          : 'border-border bg-void/70 hover:border-crimson/70 hover:bg-surface/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono-label text-[9px]">
                          <span style={{ color: landmark.mapColor }}>
                            {INTERACTION_TYPE_META[landmark.type].label}
                          </span>
                          <span className="text-border">·</span>
                          <span className="text-ash">{landmark.district}</span>
                        </div>
                        <p className="mt-1 font-heading text-sm tracking-[0.08em] text-white">
                          {landmark.title}
                        </p>
                        <p className="font-jp text-xs text-ash">
                          {landmark.jpTitle}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {discovered ? (
                          <span className="inline-flex items-center gap-1 border border-crimson/60 bg-crimson/15 px-1.5 py-0.5 font-mono-label text-[9px] text-white">
                            <Check className="h-2.5 w-2.5 text-crimson" />
                            VISITED
                          </span>
                        ) : (
                          <span className="border border-border px-1.5 py-0.5 font-mono-label text-[9px] text-ash">
                            UNVISITED
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ash">
                          <Navigation className="h-3 w-3 text-crimson" />
                          {landmark.position[0]},{landmark.position[2]}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Realms Tab */
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <p className="mb-4 max-w-2xl text-xs leading-relaxed text-ash">
              Seireitei is the active interactive 3D realm in Phase 1. Adjacent
              BLEACH realms are presented as curated editorial previews or locked
              future phases—never misrepresented as explorable 3D spaces.
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {WORLDS.map((world) => {
                const isCurrent = world.id === 'seireitei';

                if (isCurrent) {
                  return (
                    <button
                      key={world.id}
                      type="button"
                      onPointerDown={stopCanvasPropagation}
                      onClick={handleClose}
                      className="flex flex-col justify-between border border-crimson bg-surface/85 p-4 text-left transition-colors hover:bg-surface"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono-label text-[10px] text-crimson">
                              {world.realm} {'//'} ACTIVE REALM
                            </p>
                            <h3 className="mt-1 font-display text-2xl tracking-[0.08em] text-white">
                              {world.name}
                            </h3>
                            <p className="font-jp text-xs text-ash">
                              {world.jpName}
                            </p>
                          </div>
                          <StatusBadge status={world.status} />
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-white/85">
                          {world.description}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono-label text-[10px] text-white">
                        <span>6 Interactive Landmarks</span>
                        <span className="text-crimson">Return to Courtyard →</span>
                      </div>
                    </button>
                  );
                }

                return (
                  <Link
                    key={world.id}
                    href={getExploreWorldHref(world.id)}
                    onPointerDown={stopCanvasPropagation}
                    onClick={(e) => {
                      stopCanvasPropagation(e);
                      useUiStore.getState().setMapOpen(false);
                    }}
                    className="group flex flex-col justify-between border border-border bg-void/80 p-4 transition-colors hover:border-white/40 hover:bg-surface/60"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            className="font-mono-label text-[10px]"
                            style={{ color: world.accentColor }}
                          >
                            {world.realm}
                          </p>
                          <h3 className="mt-1 font-display text-2xl tracking-[0.08em] text-white">
                            {world.name}
                          </h3>
                          <p className="font-jp text-xs text-ash">
                            {world.jpName}
                          </p>
                        </div>
                        <StatusBadge status={world.status} />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-ash">
                        {world.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono-label text-[10px] text-ash group-hover:text-white">
                      <span>{world.tags.slice(0, 2).join(' · ')}</span>
                      <span className="inline-flex items-center gap-1">
                        Open Realm Page <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
