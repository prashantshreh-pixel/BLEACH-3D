import * as THREE from 'three';

export interface LandingSlateTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates a paired moonlit volcanic obsidian flagstone color + roughness map
 * so lanterns, rim lights, and crimson portal reflections glint subtly across the avenue.
 */
export function createLandingSlateTextures(
  repeatX = 14,
  repeatY = 26
): LandingSlateTextureSet | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!cCtx || !rCtx) return null;

  cCtx.fillStyle = '#0D0E14';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = 0; r < rows; r++) {
    const offsetX = r % 2 === 1 ? cellW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const hash = Math.sin(r * 19.31 + c * 91.17) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const v = Math.floor(16 + frac * 14);
      const b = Math.floor(v * 1.24);
      cCtx.fillStyle = `rgb(${v}, ${v + 2}, ${b})`;
      cCtx.fillRect(c * cellW + offsetX + 2, r * cellH + 2, cellW - 4, cellH - 4);

      // Subtle glossy wet-slate roughness variation per stone
      const rough = Math.floor(72 + frac * 78);
      rCtx.fillStyle = `rgb(${rough}, ${rough}, ${rough})`;
      rCtx.fillRect(c * cellW + offsetX + 2, r * cellH + 2, cellW - 4, cellH - 4);
    }
  }

  // Deep mortar seams
  cCtx.strokeStyle = '#07080C';
  cCtx.lineWidth = 2;
  rCtx.strokeStyle = '#E0E0E0';
  rCtx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    cCtx.beginPath();
    cCtx.moveTo(0, r * cellH);
    cCtx.lineTo(size, r * cellH);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(0, r * cellH);
    rCtx.lineTo(size, r * cellH);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);
  roughnessMap.needsUpdate = true;

  return { map, roughnessMap };
}

/**
 * Generates crisp moonlit whitewashed Sekkiseki plaster wall masonry.
 */
export function createLandingPlasterTexture(
  repeatX = 5,
  repeatY = 2
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#D6DBE4';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 32) {
    const hash = Math.sin(y * 0.43 + 2.1) * 43758.5453;
    const frac = hash - Math.floor(hash);
    const tone = Math.floor(204 + frac * 16);
    ctx.fillStyle = `rgb(${tone}, ${tone + 3}, ${tone + 10})`;
    ctx.fillRect(0, y, size, 31);

    ctx.fillStyle = 'rgba(20, 24, 34, 0.16)';
    ctx.fillRect(0, y + 31, size, 1);
  }

  ctx.fillStyle = 'rgba(20, 24, 34, 0.12)';
  for (let row = 0; row < 8; row++) {
    const stagger = (row % 2) * 32;
    for (let x = stagger; x < size; x += 64) {
      ctx.fillRect(x, row * 32, 1, 32);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a detailed radiant full Moon surface texture with dramatic silver-slate maria.
 */
export function createLandingMoonTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const baseGrad = ctx.createRadialGradient(
    size * 0.44,
    size * 0.4,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.52
  );
  baseGrad.addColorStop(0, '#FFFFFF');
  baseGrad.addColorStop(0.55, '#E4ECF8');
  baseGrad.addColorStop(0.85, '#C4D3EA');
  baseGrad.addColorStop(1, '#9EB2D2');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  const maria = [
    { x: 0.34, y: 0.35, r: 0.15, a: 0.16 },
    { x: 0.58, y: 0.31, r: 0.17, a: 0.18 },
    { x: 0.65, y: 0.53, r: 0.12, a: 0.15 },
    { x: 0.42, y: 0.61, r: 0.14, a: 0.13 },
    { x: 0.27, y: 0.52, r: 0.1, a: 0.14 },
    { x: 0.5, y: 0.46, r: 0.09, a: 0.11 },
    { x: 0.69, y: 0.38, r: 0.08, a: 0.12 },
  ];

  for (const m of maria) {
    const grad = ctx.createRadialGradient(
      m.x * size,
      m.y * size,
      0,
      m.x * size,
      m.y * size,
      m.r * size
    );
    grad.addColorStop(0, `rgba(74, 90, 124, ${m.a})`);
    grad.addColorStop(0.65, `rgba(92, 108, 142, ${m.a * 0.55})`);
    grad.addColorStop(1, 'rgba(92, 108, 142, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(m.x * size, m.y * size, m.r * size, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft smooth radial glow sprite texture for the Moon halo and spirit flares.
 */
export function createRadialGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    0,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.24, 'rgba(235, 244, 255, 0.58)');
  grad.addColorStop(0.55, 'rgba(180, 206, 248, 0.18)');
  grad.addColorStop(1, 'rgba(120, 150, 210, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
