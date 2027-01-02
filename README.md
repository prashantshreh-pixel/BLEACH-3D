# BLEACH — Requiem of Souls

> **An unofficial, non-commercial 3D scroll showcase and editorial lore archive exploring the Soul Society.**  
> **Active Experience:** 4-Act **3D Crimson Silhouette Scroll Showcase (`/`)** paired with a complete zero-WebGL **Editorial Archive (`/characters`, `/locations`, `/zanpakuto`, `/lore`, `/about`)**.  
> **Note:** Interactive 3D Seireitei courtyard exploration mode (`/explore`, `/explore/[world]`) has been removed/paused for now and remains preserved in git history (`8593109`).

---

## 1. Overview

**BLEACH — Requiem of Souls** blends a stark, high-contrast Japanese editorial aesthetic (**Void `#070707`**, **Obsidian `#111111`**, **White `#F5F5F5`**, and restrained **Crimson `#B51224`**) with a choreographed Three.js / React Three Fiber 3D scroll experience.

Visitors arrive through a brief skippable calligraphy curtain into a **4-act scroll-driven 3D landing experience (`/`)**—featuring a crimson silhouette parallax stage, volumetric 3D lightning, a Seireimon corridor flythrough, the Sanctuary of Blades, and a live realm-attuned Senkaimon panorama—leading directly into a full editorial archive of Gotei 13 Captains, Zanpakuto blades, Seireitei locations, and Soul Society chronicles.

---

## 2. Active Features

### 4-Act 3D Scroll Showcase (`/`)
- **Opening Calligraphy Curtain**: Brief (~0.9 s) skippable Japanese calligraphy opening (`死神・魂の鎮魂歌`) with instant bypass under `prefers-reduced-motion` and a graceful atmospheric CSS fallback if WebGL is unavailable.
- **Self-Contained 3D Landing Engine (`src/world/landing/`)**: Real-time Three.js / R3F canvas choreographed via a zero-rerender 60 fps Catmull-Rom camera spline across four editorial acts:
  - **Act I (Threshold)**: Crimson silhouette 3D relief stage, volumetric 3D lightning arcs, levitating procedural Zanpakuto, and authentic BLEACH typography.
  - **Act II (Seireimon)**: Flythrough past the white gate along a glowing stone-lantern corridor framed by Sekkiseki bastions.
  - **Act III (Sanctuary)**: Low-angle sweep around Division Monoliths, suspended spectral blades, and moonbeams beneath the Full Moon.
  - **Act IV (Realms)**: Panoramic ascent framing the swirling GLSL Senkaimon Portal with **live realm-hover lighting** across Seireitei, Rukongai, Hueco Mundo, Karakura Town, and Wandenreich.
- **Editorial Polish & Motion Controls**: Smooth mouse parallax, damped scroll-velocity camera banking, pointer-tracked 3D `<TiltCard>` panels, a clickable right-edge **Chapter Rail**, and automatic `prefers-reduced-motion` + WebGL fallback handling.

### Editorial Archive Mode (Zero WebGL Required)
- Complete SSR-safe catalog and detail dossiers accessible without a 3D canvas:
  - **Characters** (`/characters`, `/characters/[slug]`): Profiles with faction filtering, combat telemetry bars, character-specific atmosphere accents, and linked Zanpakuto.
  - **Locations** (`/locations`, `/locations/[slug]`): Seireitei architectural dossiers paired with realm overview cards for all five dimensions of the Soul Cycle.
  - **Zanpakuto** (`/zanpakuto`, `/zanpakuto/[slug]`): Classification filters, release commands, Shikai & Bankai breakdowns, and wielder links.
  - **Lore** (`/lore`, `/lore/[slug]`): Category-filtered long-form chronicles with Japanese glossary terms and cross-referenced entities.
  - **About** (`/about`): Project mission, active experience overview, realm index, asset provenance, and legal notice.

---

## 3. Architecture & Directory Map

### Tech Stack
- **Framework**: Next.js `16.5.3` (App Router + Turbopack), React `19.3.1`, TypeScript `5.9.3`
- **3D Engine**: Three.js `0.188.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`
- **State & Validation**: Zustand `5.1.1`, Zod `4.6.7`
- **Styling & Icons**: Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), `lucide-react` `1.96.0`, Google Fonts (`Dela Gothic One`, `Shippori Mincho`, `Yuji Boku`, `Zen Kaku Gothic New`)

### Directory Map
```text
g:\Projects\Bleach 3D\
├── docs/
│   └── ASSET_AUDIT.md               # Asset inventory & Blender/glTF pipeline reference
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Fonts, Void dark shell, fan-project metadata
│   │   ├── globals.css              # Design tokens, editorial utilities, reduced-motion rules
│   │   ├── icon.svg & favicon.ico   # Void/Crimson BleachMark site icons
│   │   ├── page.tsx                 # 4-Act Scroll-Driven 3D Crimson Silhouette Showcase
│   │   ├── characters/              # Archive index & [slug] dossiers
│   │   ├── locations/               # Archive index & [slug] dossiers
│   │   ├── zanpakuto/               # Archive index & [slug] dossiers
│   │   ├── lore/                    # Archive index & [slug] chronicles
│   │   └── about/page.tsx           # Mission, scope, realm index & legal notice
│   ├── components/
│   │   ├── archive/                 # ArchiveShell & filterable catalogs
│   │   ├── shell/                   # LandingIntro & landing/* (TiltCard, ChapterRail, Acts)
│   │   └── ui/                      # BleachMark
│   ├── data/                        # Zod-validated worlds, characters, factions, locations, zanpakuto, lore
│   ├── hooks/                       # Store hydration
│   ├── lib/                         # Archive route helpers
│   ├── stores/                      # ui-store, interaction-store
│   ├── types/                       # Shared TS interfaces & Zod schemas
│   └── world/
│       └── landing/                 # Self-contained 4-act 3D landing canvas, shaders, lighting & scenes
├── package.json
├── tsconfig.json
├── next.config.ts
└── eslint.config.mjs
```

---

## 4. Getting Started

### Prerequisites
- **Node.js** `22.x` or later
- **npm** `11.x` or later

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
```

> **Windows PowerShell 5.1 Note:** Chain commands with `;` rather than `&&` (e.g., `npx tsc --noEmit; npm run lint`).

---

## 5. Status & Roadmap

- [x] 4-Act 3D Crimson Silhouette Scroll Showcase (`/`) with volumetric lightning, Seireimon corridor, Sanctuary of Blades, live realm-hover Senkaimon lighting, and authentic BLEACH typography
- [x] Full zero-WebGL Editorial Archive (Characters, Locations, Zanpakuto, Lore, About)
- [ ] **Paused / Deferred**: Interactive 3D Seireitei courtyard exploration mode (preserved in git commit `8593109` for potential future return)
- [ ] **Expanded Archive Roster**: Additional Gotei 13 Captains, Espada, Quincy Sternritter, Zanpakuto entries, and cross-linked timeline chronicles

---

## 6. Unofficial Fan Project & Legal Disclaimer

**BLEACH — Requiem of Souls** is an **unofficial, non-commercial fan tribute** built for artistic, educational, and technical demonstration purposes.

- **Intellectual Property**: *BLEACH*, its characters, factions, locations, Zanpakuto names, and story concepts are the property of **Tite Kubo**, **Shueisha**, **TV Tokyo**, **dentsu**, and **Studio Pierrot**. This project is neither affiliated with nor endorsed by any official rights holder.
- **Original Assets**: Every 3D mesh, custom shader, SVG emblem, UI layout, and editorial summary in this repository is original procedural or hand-authored work. No proprietary models, anime stills, or manga scans are redistributed.
