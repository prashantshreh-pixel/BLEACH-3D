import * as THREE from 'three';

/**
 * Generates a subtle procedural dark volcanic slate flagstone tile texture.
 * Caller is responsible for disposing the returned CanvasTexture on unmount.
 */
export function createSlateGroundTexture(repeatX = 18, repeatY = 18): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Base volcanic obsidian slate
  ctx.fillStyle = '#151720';
  ctx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;

  // Deterministic pseudo-random per-tile luminance variation
  for (let r = 0; r < rows; r++) {
    const offsetX = r % 2 === 1 ? cellW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const hash = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const shade = Math.floor(20 + frac * 11);
      const blueShift = Math.floor(shade * 1.18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${blueShift})`;
      ctx.fillRect(c * cellW + offsetX + 2, r * cellH + 2, cellW - 4, cellH - 4);
    }
  }

  // Crisp subtle mortar lines
  ctx.strokeStyle = '#0B0C11';
  ctx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(size, r * cellH);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle whitewashed Sekkiseki plaster & masonry joint texture.
 */
export function createSekkisekiWallTexture(repeatX = 6, repeatY = 2): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Cool moonlit alabaster-white plaster
  ctx.fillStyle = '#D5D9E1';
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal plaster bands & fine stone grain
  for (let y = 0; y < size; y += 32) {
    const hash = Math.sin(y * 0.37) * 43758.5453;
    const frac = hash - Math.floor(hash);
    const tone = Math.floor(206 + frac * 14);
    ctx.fillStyle = `rgb(${tone}, ${tone + 3}, ${tone + 9})`;
    ctx.fillRect(0, y, size, 31);

    ctx.fillStyle = 'rgba(28, 32, 42, 0.14)';
    ctx.fillRect(0, y + 31, size, 1);
  }

  // Subtle vertical ashlar seams
  ctx.fillStyle = 'rgba(28, 32, 42, 0.11)';
  for (let row = 0; row < 8; row++) {
    const stagger = (row % 2) * 32;
    for (let x = stagger; x < size; x += 64) {
      ctx.fillRect(x, row * 32, 1, 32);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a crisp moon surface canvas texture with subtle dark maria shading.
 */
export function createMoonSurfaceTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size * 0.45,
    size * 0.42,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.52
  );
  grad.addColorStop(0, '#F7F9FF');
  grad.addColorStop(0.65, '#DCE5F5');
  grad.addColorStop(1, '#AEBBD4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle lunar maria blotches
  const spots = [
    { x: 0.34, y: 0.36, r: 0.14, a: 0.12 },
    { x: 0.58, y: 0.32, r: 0.16, a: 0.14 },
    { x: 0.64, y: 0.54, r: 0.11, a: 0.11 },
    { x: 0.42, y: 0.62, r: 0.13, a: 0.09 },
    { x: 0.28, y: 0.52, r: 0.09, a: 0.1 },
  ];
  for (const s of spots) {
    const sg = ctx.createRadialGradient(
      s.x * size,
      s.y * size,
      0,
      s.x * size,
      s.y * size,
      s.r * size
    );
    sg.addColorStop(0, `rgba(92, 106, 134, ${s.a})`);
    sg.addColorStop(1, 'rgba(92, 106, 134, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(s.x * size, s.y * size, s.r * size, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
