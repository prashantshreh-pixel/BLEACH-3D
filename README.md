# BLEACH — Requiem of Souls

> **An unofficial, non-commercial interactive 3D world and editorial lore archive exploring the Soul Society.**  
> **First Release (Milestone 1):** Explorable 3D **Seireitei — Court of Pure Souls** (`瀞霊廷`) paired with a complete zero-WebGL **Archive Mode**.

---

## 1. Overview

**BLEACH — Requiem of Souls** blends a dark, moonlit, Japanese editorial aesthetic (**Void `#070707`**, **Obsidian `#111111`**, **White `#F5F5F5`**, and restrained **Crimson `#B51224`**) with an interactive Three.js / React Three Fiber 3D courtyard experience.

Visitors arrive through a brief skippable calligraphy curtain into a **4-act scroll-driven 3D landing experience (`/`)** before stepping directly into the walled southern plaza of Seireitei using **mouse or touch alone**—clicking walkable flagstones to glide through **Seireimon Gate**, orbiting around monumental architecture, inspecting six interactive landmarks, and consulting an in-depth editorial archive that works seamlessly even on devices without WebGL.

---

## 2. Features Implemented (Milestone 1)

### 3D World & Exploration (`/explore`, `/explore/seireitei`)
- **4-Act Scroll-Driven 3D Landing Experience (`/`)**:
  - Brief (~0.9 s) skippable Japanese calligraphy opening curtain (`死神・魂の鎮魂歌`) with instant bypass under `prefers-reduced-motion` and graceful atmospheric CSS fallback if WebGL is unavailable.
  - Real-time Three.js / R3F landing canvas (`src/world/landing/`) choreographed via a zero-rerender 60 fps Catmull-Rom camera spline across four editorial acts: **Act I (Threshold)** levitating procedural 3D Zanpakuto, orbiting Reiatsu rings, and crimson slash ribbon before Seireimon; **Act II (Seireimon)** dramatic flythrough past the white gate along a glowing stone-lantern corridor; **Act III (Sanctuary)** low-angle sweep around Division Monoliths, suspended spectral blades, and moonbeams beneath the Full Moon; and **Act IV (Realms)** panoramic ascent framing the swirling GLSL Senkaimon Portal and oversized Full Moon above the Seireitei skyline.
  - Smooth mouse parallax, damped scroll-velocity camera banking & Shunpo FOV surge, scroll-reactive 3D sakura/ember/ash particles, pointer-tracked 3D perspective `<TiltCard>` panels, a clickable right-edge **Chapter Rail** (`01–04`), and **live realm-hover Senkaimon lighting** that shifts 3D fog, rim lights, and vortex colors when hovering Seireitei, Rukongai, Hueco Mundo, Karakura Town, or Wandenreich.
- **Stylized Moonlit Seireitei Courtyard**: Modular procedural architecture aligned 1:1 with canonical layout bounds (`src/data/seireitei-layout.ts`):
  - **Seireimon — White Southern Gate** spanning the 10 m imperial avenue opening in the Sekkiseki curtain wall.
  - **First Division — Taishado Hall** multi-tiered palace pavilion with backlit shoji screens.
  - **Chronicle of the Court Guard** carved obsidian monolith with glowing crimson inscriptions.
  - **Senbonzakura — Blade Shrine** stepped stone altar featuring a levitating procedural 3D katana.
  - **Byakuya Kuchiki Encounter** in the northwest sakura grove with a stylized architectural Captain spirit monolith and drifting `#F4C2C2` cherry blossom petals.
  - **Sokyoku Overlook & Senkaimon** sliding gateway with a custom GLSL crimson-obsidian dimensional vortex and distant Sokyoku Execution Hill silhouette.
  - Instanced stone tōrō lanterns, layered outer skyline silhouettes, an oversized northern moon, midnight fog (`#08090F`), and quality-scaled reishi/ash particles.
- **Mouse & Touch-Only Navigation**: Point-and-click / tap-to-move ground targeting with 2D slab-AABB wall collision, smart waypoint routing through Seireimon Gate, wall-blocking raycast guards, and 3D camera-vs-obstacle collision pull-in so walls never occlude landmarks.
- **6 Clickable Landmarks & State-Preserving Inspection Drawer**: Clicking any 3D hotspot smoothly frames the landmark in inspection mode while keeping drag-to-orbit and zoom active. Desktop displays a translucent right drawer; mobile docks a responsive bottom sheet. Closing the panel smoothly restores the previous explore camera pose without remounting the 3D canvas.
- **Interactive Seireitei Map & Realm Selector**: Dual-tab modal featuring a 1:1 architectural SVG schematic (Sekkiseki walls, central avenue, live visitor position reticle, 6 clickable landmark pins with visited status, and a mobile-friendly quick-jump list) plus a **Realms** selector.
- **Future World Previews**: Dedicated editorial pages for **Rukongai** (`PREVIEW`), **Hueco Mundo — Las Noches** (`PREVIEW`), **Karakura Town** (`LOCKED`), and **Wandenreich — Silbern** (`LOCKED`), clearly badged with their roadmap status.
- **Procedural Ambient Web Audio**: 100% original Web Audio API temple-wind and dark harmonic drone—**muted by default**, initializing `AudioContext` strictly on explicit user interaction, with smooth gain ramping.
- **Quality Presets & Accessibility**:
  - Live runtime switching between **Cinematic** (`dpr [1,2]`, 2048px shadows, 220 particles), **Balanced** (`dpr [1,1.5]`, 1024px shadows, 110 particles), and **Performance** (`dpr [1,1]`, shadows off, 36 particles) without remounting `<Canvas>`.
  - Automatic `prefers-reduced-motion` detection + explicit **Reduced Motion** toggle (`data-reduced-motion="true"`), skipping cinematic animations and calming particle drift.
  - Graceful **WebGL Fallback** (`WorldErrorBoundary`, WebGL probe, and `webglcontextlost` handling) with an in-place retry action and one-click Archive Mode entry.

### Editorial Archive Mode (Zero WebGL Required)
- Complete SSR-safe catalog and detail dossiers accessible without a 3D canvas:
  - **Characters** (`/characters`, `/characters/[slug]`): 6 profiles with faction filtering, combat telemetry bars, character-specific atmosphere accents, and linked Zanpakuto.
  - **Locations** (`/locations`, `/locations/[slug]`): Seireitei architectural dossiers with `?landmark=` deep-links directly into the 3D scene, plus realm overview cards.
  - **Zanpakuto** (`/zanpakuto`, `/zanpakuto/[slug]`): Classification filters, release commands, Shikai & Bankai breakdowns, and wielder links.
  - **Lore** (`/lore`, `/lore/[slug]`): Category-filtered long-form chronicles with Japanese glossary terms and cross-referenced entities.
  - **About** (`/about`): Project mission, controls guide, roadmap, procedural asset provenance, and legal notice.

---

## 3. Controls (No WASD / No Keyboard Required)

Exploration is designed from the ground up for **mouse and touch only**—no WASD, arrow keys, or keyboard bindings are required at any point.

| Action | Desktop (Mouse / Trackpad) | Mobile / Tablet (Touch) |
| --- | --- | --- |
| **Move / Walk** | Left-click walkable courtyard ground (`< 6 px` press) | Tap walkable courtyard ground |
| **Orbit / Look** | Left-click + drag on the 3D viewport | Single-finger drag on the 3D viewport |
| **Zoom In / Out** | Mouse scroll wheel **or** HUD `+` / `−` buttons | Two-finger pinch **or** HUD `+` / `−` buttons |
| **Inspect Landmark** | Click any glowing 3D landmark beacon or structure | Tap any glowing 3D landmark beacon or structure |
| **Fast-Travel** | Open **Map** (top-right) and click a pin or list item | Tap **Map** (top-right) and tap a landmark in the list |
| **Reset View** | Click **Reset View** (bottom-right) | Tap **Reset View** (bottom-right) |
| **Skip Reveal** | Click **Skip Reveal** during initial crane-in | Tap **Skip Reveal** during initial crane-in |

All HUD panels, drawers, and modals strictly isolate pointer and wheel events so clicking or scrolling UI never triggers movement in the 3D world underneath.

---

## 4. Architecture & Routes

### Tech Stack
- **Framework**: Next.js `16.5.3` (App Router + Turbopack), React `19.3.1`, TypeScript `5.9.3`
- **3D Engine**: Three.js `0.188.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`
- **State & Validation**: Zustand `5.1.1`, Zod `4.6.7`
- **Styling & Icons**: Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), `lucide-react` `1.96.0`, Google Fonts (`Bebas Neue`, `Oswald`, `Inter`, `Noto Sans JP`, `IBM Plex Mono`)

### Five Core Systems
1. **Foundation, Spatial Contract & State** (`src/types/`, `src/data/`, `src/stores/`) — Zod-validated schemas, canonical Seireitei bounds/obstacles/landmarks, lore datasets, and SSR-safe Zustand stores (`useWorldStore`, `useInteractionStore`, `useUiStore`).
2. **3D Engine, Scroll Landing & Seireitei Scene** (`src/world/landing/`, `src/world/engine/`, `src/world/scenes/Seireitei/`, `src/world/lighting/`, `src/world/effects/`) — Scroll-choreographed 4-act landing canvas (`Landing3DCanvas`), persistent Explore WebGL canvas, quality preset controller, camera state machine (`cinematic` / `explore` / `inspection`), procedural architecture, moonlit lighting, and particle systems.
3. **Navigation & Interaction Engine** (`src/world/navigation/`, `src/world/interactions/`) — Ground targeting, AABB obstacle pathing & camera pull-in (`GroundTargeting.ts`), raycast wall blockers (`PointAndClickController.tsx`), and 6 interactive landmark beacons (`InteractionManager.tsx`, `InteractionTarget.tsx`).
4. **Explore Shell, HUD, Overlays & Audio** (`src/components/shell/`, `src/components/hud/`, `src/components/overlays/`, `src/lib/audio.ts`) — Persistent 3D viewport wrapper, responsive HUD, inspection drawer/bottom sheet, interactive SVG world map, settings modal, and procedural Web Audio synthesizer.
5. **Editorial Archive Mode** (`src/components/archive/`, `src/app/characters|locations|zanpakuto|lore|about/`) — Zero-WebGL browsable encyclopedia linked directly to 3D landmarks.

### Directory Map
```text
g:\Projects\Bleach 3D\
├── docs/
│   └── ASSET_AUDIT.md               # Asset inventory, spatial contract & Blender/glTF pipeline
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Fonts, Void dark shell, fan-project metadata
│   │   ├── globals.css              # Design tokens, editorial utilities, reduced-motion rules
│   │   ├── icon.svg & favicon.ico   # Void/Crimson BleachMark site icons
│   │   ├── page.tsx                 # 4-Act Scroll-Driven 3D Landing Experience
│   │   ├── explore/
│   │   │   ├── page.tsx             # Redirects/mounts Seireitei 3D experience
│   │   │   └── [world]/page.tsx     # Seireitei 3D or Future World Previews (404 on invalid)
│   │   ├── characters/              # Archive index & [slug] dossiers
│   │   ├── locations/               # Archive index & [slug] dossiers
│   │   ├── zanpakuto/               # Archive index & [slug] dossiers
│   │   ├── lore/                    # Archive index & [slug] chronicles
│   │   └── about/page.tsx           # Mission, controls, roadmap & legal notice
│   ├── components/
│   │   ├── archive/                 # ArchiveShell & filterable catalogs
│   │   ├── hud/                     # ExploreHud & AmbientAudioEngine
│   │   ├── overlays/                # InteractionPanel, WorldMapModal, SettingsModal
│   │   ├── shell/                   # LandingIntro, landing/* (TiltCard, ChapterRail, Acts), ExploreExperience, FutureWorldPreview
│   │   └── ui/                      # BleachMark, StatusBadge
│   ├── data/                        # Zod-validated layout, worlds, characters, factions, locations, zanpakuto, lore, interactions
│   ├── hooks/                       # Store hydration & touch-device detection
│   ├── lib/                         # Route helpers & procedural Web Audio engine
│   ├── stores/                      # world-store, interaction-store, ui-store
│   ├── types/                       # Shared TS interfaces & Zod schemas
│   └── world/                       # R3F Landing3DCanvas (4-act scroll scene), WorldCanvas, CameraManager, GroundTargeting, Seireitei scene & effects
├── package.json
├── tsconfig.json
├── next.config.ts
└── eslint.config.mjs
```

### Spatial Conventions
All 3D scene geometry, navigation collision checks, 2D SVG map projections, and future Blender exports share the exact contract documented in [`docs/ASSET_AUDIT.md`](./docs/ASSET_AUDIT.md):
- **Coordinate System**: Right-handed **+Y Up**, **1 unit = 1 meter**, **-Z = North** (First Division Hall), **+Z = South** (Seireimon approach).
- **Navigable Bounds**: `x ∈ [-36, 36]`, `z ∈ [-34, 34]`; default spawn `[0, 0, 28]` facing `[0, 2, 12]`.
- **Single Source of Truth**: All 12 wall/building/plinth collision boxes live in `SEIREITEI_OBSTACLES` (`src/data/seireitei-layout.ts`), and all 6 interactive landmarks live in `SEIREITEI_LANDMARKS` / `WORLD_INTERACTIONS`.

---

## 5. Getting Started

### Prerequisites
- **Node.js** `22.x` or later (verified on `v22.23.5`)
- **npm** `11.x` or later (verified on `11.4.1`)

### Commands
```bash
# Install dependencies
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Type-check TypeScript
npx tsc --noEmit

# Run ESLint
npm run lint

# Build production bundle
npm run build

# Serve production build locally
npm run start
```

> **Windows PowerShell 5.1 Note:** Chain commands with `;` rather than `&&` (e.g., `npx tsc --noEmit; npm run lint; npm run build`).

---

## 6. Roadmap & Asset Pipeline

### Completed (Milestone 1)
- [x] Next.js 16 + React 19 + R3F v9 + Drei v10 + Tailwind v4 + Zod v4 + Zustand v5 foundation
- [x] 4-act scroll-driven 3D landing experience (`/`) with levitating Zanpakuto, Seireimon flythrough, Sanctuary of Blades, Senkaimon & Full Moon panorama, mouse parallax, 3D tilt cards, chapter rail, and live realm-hover lighting
- [x] Stylized procedural moonlit Seireitei 3D courtyard with 1:1 obstacle collision & camera pull-in
- [x] Mouse-only & touch-only navigation (ground click/tap, drag orbit, scroll/pinch/`+`/`−` zoom)
- [x] 6 interactive Seireitei landmarks with state-preserving inspection drawer & persistent local discoveries
- [x] Interactive SVG Seireitei Map, Realms switcher, Settings modal, Quality presets, Reduced Motion & WebGL fallback
- [x] Original procedural Web Audio ambient drone
- [x] Full zero-WebGL Archive Mode (Characters, Locations, Zanpakuto, Lore, About) & Future World Preview pages

### Planned Next Milestones
- [ ] **Bespoke 3D Art Upgrade (Blender → glTF)**: Replace modular procedural blockouts with sculpted `.glb` hero architecture and props while preserving exact `y = 0` base pivots.
- [ ] **Additional Explorable 3D Realms**: Promote **Rukongai** and **Hueco Mundo (Las Noches)** from `PREVIEW` to full explorable 3D scenes, followed by **Karakura Town** and **Wandenreich (Silbern)**.
- [ ] **Expanded Archive Roster**: Additional Gotei 13 Captains, Espada, Quincy Sternritter, Zanpakuto entries, and cross-linked timeline chronicles.
- [ ] **Spatial & Environmental Polish**: Subtle localized audio cues per district, optional camera bookmarks, and PBR KTX2 texture streaming.

### Asset Requirements & Blender Intake Workflow
See [`docs/ASSET_AUDIT.md`](./docs/ASSET_AUDIT.md) for the full asset inventory, triangle budgets (`< 180k` cinematic / `< 90k` balanced / `< 45k` performance), Draco/Meshopt compression targets, and the planned `blender-project/` → `public/models/` hot-swap workflow.

---

## 7. Unofficial Fan Project & Legal Disclaimer

**BLEACH — Requiem of Souls** is an **unofficial, non-commercial fan tribute** built for artistic, educational, and technical demonstration purposes.

- **Intellectual Property**: *BLEACH*, its characters, factions, locations, Zanpakuto names, and story concepts are the property of **Tite Kubo**, **Shueisha**, **TV Tokyo**, **dentsu**, and **Studio Pierrot**. This project is neither affiliated with nor endorsed by any official rights holder.
- **Original Assets**: Every 3D mesh, custom shader, SVG emblem, UI layout, editorial summary, and Web Audio synthesizer in this repository is **100% original procedural or hand-authored work**. No proprietary models, textures, music, voice clips, anime stills, or manga scans are included or redistributed.
