'use client';

/**
 * Safely probes browser WebGL2 / WebGL1 availability without leaking GPU contexts.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }

  try {
    const canvas = document.createElement('canvas');
    const contextAttributes: WebGLContextAttributes = {
      antialias: false,
      depth: true,
      failIfMajorPerformanceCaveat: false,
      powerPreference: 'default',
    };

    const gl =
      (canvas.getContext('webgl2', contextAttributes) as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl', contextAttributes) as WebGLRenderingContext | null) ??
      (canvas.getContext('experimental-webgl', contextAttributes) as WebGLRenderingContext | null);

    if (!gl || gl.isContextLost()) {
      return false;
    }

    // Release probe context immediately so we never exhaust browser context slots.
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}
