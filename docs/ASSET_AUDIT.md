# BLEACH: Requiem of Souls — Asset Audit & 3D Production Pipeline

> **Status:** Initial Foundation Audit (Repository Bootstrap)  
> **Scope:** Asset inventory, spatial coordinate contract, procedural Seireitei blockout specification, and future Blender → glTF production pipeline.

---

## 1. Repository Asset Audit

A full inspection of the repository workspace (`g:\Projects\Bleach 3D`) and remote (`https://github.com/prashantshreh-pixel/BLEACH-3D.git`) at project initialization confirmed:

| Asset Category | Local Files Found | Notes |
| --- | :---: | --- |
| 3D Models (`.glb`, `.gltf`, `.fbx`, `.obj`, `.blend`) | **0** | Clean greenfield repository; no imported meshes. |
| PBR Textures & HDRIs (`.png`, `.jpg`, `.webp`, `.ktx2`, `.hdr`, `.exr`) | **0** | Procedural materials and runtime canvas/shader textures will be used in Phase 1. |
| 2D Portraits, Emblems & UI Sprites (`.svg`, `.png`, `.webp`) | **0** | Editorial typography, crisp vector emblems (SVG), and color-graded atmosphere cards will anchor Phase 1 UI. |
| Audio / Ambient Loops (`.mp3`, `.ogg`, `.wav`) | **0** | Web Audio procedural synth ambience (default muted) or optional future curated loops. |

### Architectural Implication
Because zero external media assets exist at bootstrap, the **Phase 1 Seireitei Courtyard** must be **100% self-contained** via modular procedural Three.js / React Three Fiber geometry, custom instanced meshes (sakura petals, reishi dust motes, stone lantern flames), and physically plausible PBR materials derived from the *Requiem of Souls* palette. Every spatial coordinate and collision volume is single-sourced from `src/data/seireitei-layout.ts` and `src/data/interactions.ts`.

---

## 2. Coordinate, Scale & Spatial Truth Convention

All 3D scene modules (`src/world/**`), interactive map projections, and future Blender exports **must** conform to the following world-space contract:

| Parameter | Standard | Details |
| --- | --- | --- |
| **Up Axis** | **+Y Up** | Right-handed coordinate system (standard glTF 2.0 / Three.js). |
| **World Scale** | **1 unit = 1 meter** | Human figure reference height ≈ `1.75m – 1.85m`; monumental walls ≈ `8m – 12m`. |
| **Cardinal Direction** | **-Z = North** | `+Z` = South (Seireimon approach), `-Z` = North (First Division Hall), `-X` = West, `+X` = East. |
| **Ground Plane** | **`y = 0`** | Courtyard stone deck lies at `y = 0`. Stepped plinths and hall dais elevate cleanly above `y = 0`. |
| **Navigable Bounds** | `x ∈ [-36, 36]`, `z ∈ [-34, 34]` | Defined in `SEIREITEI_NAV_BOUNDS` (`src/data/seireitei-layout.ts`). |
| **Default Spawn** | `[0, 0, 28]` | South of Seireimon Gate on the imperial approach avenue, looking North toward `[0, 2, 12]`. |

### Canonical Landmarks & Spatial Anchor Table

| ID | Type | Position `[x, y, z]` | Radius (m) | Camera Offset `[x, y, z]` | Content ID |
| --- | --- | --- | :---: | --- | --- |
| `seireimon-gate` | `location` | `[0, 0, 14]` | `4.5` | `[0, 5.5, 11]` | `seireimon-gate` |
| `central-stele` | `lore` | `[-10, 0, 3]` | `2.8` | `[-4.5, 3.2, 6.5]` | `seireitei-architecture` |
| `zanpakuto-pedestal` | `weapon` | `[11, 0, 2]` | `2.8` | `[5, 3.2, 6]` | `senbonzakura` |
| `first-division-hall` | `location` | `[0, 0, -14]` | `5.5` | `[0, 6.5, 14]` | `first-division-hall` |
| `byakuya-encounter` | `character` | `[-16, 0, -10]` | `3.2` | `[-5, 3.2, 7]` | `byakuya-kuchiki` |
| `sokyoku-portal` | `portal` | `[17, 0, -15]` | `4.0` | `[5, 4.5, 9]` | `sokyoku-hill` |

### Collision Obstacles (`SEIREITEI_OBSTACLES`)
The point-and-click navigation controller and the 3D scene architecture share the exact same AABB obstacle definitions (`ObstacleBox[]` in `src/data/seireitei-layout.ts`):
- **Southern Sekkiseki Wall (West & East wings)** framing the `10m`-wide Seireimon Gate passage (`x ∈ [-5, 5]` clear at `z ∈ [12.5, 15.5]`).
- **Outer Perimeter Walls** (North, West, East, and South flanking wings) enclosing the sanctuary courtyard.
- **First Division Taishado Pavilion footprint** (`x ∈ [-7, 7], z ∈ [-20, -11]`), keeping visitors on the grand forecourt stairs without clipping through the hall walls.
- **West Stele Plinth & East Blade Shrine Plinth** matching the exact stone bases of `central-stele` and `zanpakuto-pedestal`.

---

## 3. Modular Seireitei Blockout Asset Plan (Phase 1)

To guarantee high frame rates across `cinematic`, `balanced`, and `performance` quality presets while maintaining strong architectural silhouette and atmosphere:

1. **Courtyard Ground & Axial Flagstone Avenue**
   - Layered volcanic obsidian slate tiles (`#111111` / `#1A1A1A`) with recessed crimson-tinted drainage channels and subtle Sekkiseki white granite trim along the North–South ceremonial axis (`x ∈ [-5, 5]`).
2. **Seireimon — White Southern Gate (`[0, 0, 14]`)**
   - Twin monumental white Sekkiseki pylons flanking the `10m` gateway, timber-and-lacquer crossbeam lintels, curved tiled eaves, and suspended crest banners.
3. **Sekkiseki Perimeter & Inner Curtain Walls**
   - Driven directly from `SEIREITEI_OBSTACLES` dimensions: plastered white stone walls with dark timber buttresses and tiled coping ridges.
4. **First Division Taishado Hall (`[0, 0, -14]`)**
   - Multi-tiered elevated stone dais, deep crimson lacquer colonnade, double-swept irimoya roof silhouette, and glowing shoji screen bays.
5. **Central Chronicle Stele (`[-10, 0, 3]`)**
   - Carved monolithic black-stone obelisk mounted on a stepped stone plinth with subtle engraved crimson spiritual-pressure accents.
6. **Senbonzakura Blade Shrine (`[11, 0, 2]`)**
   - Stepped stone altar with dual katana rest, stylized Zanpakuto silhouette mesh, and localized swirling sakura petal emitter.
7. **Byakuya Encounter Pavilion / Sakura Grove (`[-16, 0, -10]`)**
   - Stylized spiritual figure silhouette with Captain's haori & Ginpakukazahana scarf motif beneath a gnarled white-bark cherry tree shedding soft `#F4C2C2` petals.
8. **Sokyoku Overlook & Senkaimon Portal (`[17, 0, -15]`)**
   - Elevated eastern stone terrace framing a monumental red-lacquer Torii/Senkaimon sliding gate with volumetric spectral light plane and subtle distant silhouette of Sokyoku Hill.
9. **Atmospheric & Instanced Dressing**
   - Instanced stone tōrō lanterns lining the central avenue, drifting sakura petals (instanced mesh), rising spiritual reishi dust motes, and directional moonlight/twilight key lighting with exponential void fog (`#070707`).

---

## 4. Future Blender → glTF Production Pipeline

When upgrading modular procedural blockouts to bespoke sculpted meshes, all source files and exports will follow this repository layout:

```text
blender-project/
├── scenes/
│   └── seireitei_master.blend        # Master assembly (1 Blender unit = 1m, -Y forward -> glTF -Z)
├── props/
│   ├── seireimon_gate.blend
│   ├── first_division_hall.blend
│   ├── chronicle_stele.blend
│   ├── zanpakuto_senbonzakura.blend
│   ├── senkaimon_portal.blend
│   └── stone_lantern_toro.blend
├── characters/
│   └── byakuya_silhouette.blend
└── textures/
    └── source_psd_or_png/            # Uncompressed masters (not served directly to web)

public/
└── models/
    └── seireitei/
        ├── seireimon_gate.glb        # Draco + Meshopt compressed, KTX2/WebP <= 2048px
        ├── first_division_hall.glb
        └── ...
```

### Export & Optimization Standards
- **Format:** Binary glTF 2.0 (`.glb`) with Y-Up enabled and transforms applied (`Ctrl+A` → Scale & Rotation).
- **Pivot Convention:** Origin placed at base center (`y = 0`) matching `src/data/interactions.ts` anchor positions so procedural meshes can be hot-swapped with `.glb` assets with zero coordinate drift.
- **Triangles Budget (Seireitei Courtyard):** Target `< 180k` triangles total on screen (`cinematic`), `< 90k` (`balanced`), `< 45k` (`performance`).
- **Compression:** Draco geometry compression or Meshopt (`gltf-transform optimize`), textures packed into ORM (`Occlusion / Roughness / Metallic`) channels and resized to `<= 1024px` (props) / `<= 2048px` (hero architecture).
- **Automated Verification:** Any `.glb` added under `public/models/` should be typed via `gltfjsx` or a strict manifest checked against `WorldLandmark` IDs.

---

## 5. Legal & Unofficial Fan Project Integrity

- **Unofficial Fan Tribute:** *BLEACH: Requiem of Souls* is a non-commercial, fan-made interactive 3D tribute and lore archive created purely for educational, technical demonstration, and community appreciation purposes.
- **Intellectual Property:** *BLEACH*, its characters, terminology, factions, Zanpakuto names, and world lore are the intellectual property of **Tite Kubo**, **Shueisha**, **TV Tokyo**, **dentsu**, and **Pierrot**. No ownership is claimed, and no official affiliation or endorsement exists.
- **Asset Sourcing Rules:**
  - Do **not** rip, extract, or redistribute proprietary models, textures, voice lines, music, manga scans, or anime stills from commercial games, broadcasts, or publications.
  - All 3D geometry, shaders, UI iconography, procedural ambience, and written lore summaries must be **100% original creations** or properly licensed CC0/MIT assets with attribution logged in this document.

---

## 6. User-Provided Media & Landing Backdrop Provenance

| Asset Path | Dimensions & Format | Provenance & Usage |
| --- | :---: | --- |
| `public/images/landing-crimson-silhouette.jpg` | `1040 × 1850` (9:16 JPEG) | User-provided crimson-and-black BLEACH-style silhouette backdrop artwork. Rendered on the `/` landing page inside `src/world/landing/CrimsonSilhouetteStage.tsx` via procedural 3-layer depth relief, multi-step Parallax Occlusion Mapping (POM), animated Reiatsu lightning surges, and foreground/background 3D volumetric jagged lightning ribbons. |
