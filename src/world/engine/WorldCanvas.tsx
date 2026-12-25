'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
} from 'react';
import { Canvas, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { useUiStore } from '@/stores/ui-store';
import { useWorldStore } from '@/stores/world-store';
import { getQualitySettings } from './quality';
import {
  WebGLFallbackCard,
  WorldErrorBoundary,
  detectWebGLSupport,
} from './WebGLFallback';
import { WorldManager } from './WorldManager';

export interface WorldCanvasProps {
  worldId?: string;
  className?: string;
}

export function WorldCanvas({
  worldId = 'seireitei',
  className,
}: WorldCanvasProps): JSX.Element {
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const quality = getQualitySettings(qualityPreset);

  const [webglAvailable, setWebglAvailable] = useState<boolean>(() =>
    detectWebGLSupport()
  );
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [retryNonce, setRetryNonce] = useState<number>(0);

  const cleanupCanvasListenersRef = useRef<(() => void) | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Sync missing WebGL state to Zustand store cleanly
  useEffect(() => {
    const worldStore = useWorldStore.getState();
    if (!webglAvailable) {
      worldStore.setWebglSupported(false);
      worldStore.setLoadingState({
        isLoading: false,
        loadProgress: 0,
        loadError: 'WebGL is unavailable on this browser or hardware configuration.',
      });
    }
  }, [webglAvailable]);

  // Sync active worldId into store without disrupting active explore state when unchanged
  useEffect(() => {
    const worldStore = useWorldStore.getState();
    if (worldStore.currentWorldId !== worldId) {
      worldStore.setWorld(worldId);
    }
  }, [worldId]);

  // Sync shadowMap enabled state cleanly on runtime qualityPreset changes
  useEffect(() => {
    const renderer = rendererRef.current;
    if (renderer) {
      renderer.shadowMap.enabled = quality.shadows;
      renderer.shadowMap.needsUpdate = true;
    }
  }, [quality.shadows]);

  // Dispose WebGL listeners & reset cursor on unmount
  useEffect(() => {
    return () => {
      cleanupCanvasListenersRef.current?.();
      cleanupCanvasListenersRef.current = null;
      if (rendererRef.current) {
        rendererRef.current.renderLists.dispose();
        rendererRef.current = null;
      }
      if (typeof document !== 'undefined' && document.body.style.cursor === 'pointer') {
        document.body.style.cursor = 'auto';
      }
    };
  }, []);

  const handleRetry = useCallback(() => {
    cleanupCanvasListenersRef.current?.();
    cleanupCanvasListenersRef.current = null;

    const supported = detectWebGLSupport();
    setWebglAvailable(supported);
    setContextLost(false);
    setRetryNonce((n) => n + 1);

    const worldStore = useWorldStore.getState();
    if (supported) {
      worldStore.setWebglSupported(true);
      worldStore.setLoadingState({
        isLoading: true,
        loadProgress: 25,
        loadError: null,
      });
    } else {
      worldStore.setWebglSupported(false);
      worldStore.setLoadingState({
        isLoading: false,
        loadError: 'WebGL 3D context could not be initialized.',
      });
    }
  }, []);

  const handleCreated = useCallback((state: RootState) => {
    const { gl } = state;
    rendererRef.current = gl;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    gl.shadowMap.enabled = getQualitySettings(
      useUiStore.getState().qualityPreset
    ).shadows;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    // Clean up any previous listeners before attaching
    cleanupCanvasListenersRef.current?.();

    const dom = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
      const worldStore = useWorldStore.getState();
      worldStore.setWebglSupported(false);
      worldStore.setLoadingState({
        isLoading: false,
        loadError: 'WebGL rendering context was lost.',
      });
    };

    const onContextRestored = () => {
      setContextLost(false);
      const worldStore = useWorldStore.getState();
      worldStore.setWebglSupported(true);
      worldStore.setLoadingState({
        isLoading: false,
        loadProgress: 100,
        loadError: null,
      });
    };

    dom.addEventListener('webglcontextlost', onContextLost, false);
    dom.addEventListener('webglcontextrestored', onContextRestored, false);

    cleanupCanvasListenersRef.current = () => {
      dom.removeEventListener('webglcontextlost', onContextLost, false);
      dom.removeEventListener('webglcontextrestored', onContextRestored, false);
    };

    // Mark 3D engine ready cleanly once WebGL context is live
    const worldStore = useWorldStore.getState();
    worldStore.setWebglSupported(true);
    worldStore.setLoadingState({
      isLoading: false,
      loadProgress: 100,
      loadError: null,
    });
  }, []);

  const containerClass = className
    ? `w-full h-full relative select-none touch-none ${className}`
    : 'w-full h-full relative select-none touch-none';

  if (!webglAvailable || contextLost) {
    return (
      <div className={containerClass}>
        <WebGLFallbackCard
          reason={
            contextLost
              ? 'Your graphics context was temporarily interrupted (webglcontextlost). You can retry initializing the 3D engine or switch seamlessly to Archive Mode.'
              : 'WebGL 3D acceleration was not detected in this browser environment. You can retry or browse the complete lore archive without WebGL.'
          }
          onRetry={handleRetry}
        />
      </div>
    );
  }

  return (
    <div className={containerClass} data-world-canvas={worldId}>
      <WorldErrorBoundary onRetry={handleRetry} resetKey={retryNonce}>
        <Canvas
          key={retryNonce}
          dpr={quality.dpr}
          shadows={quality.shadows ? 'soft' : false}
          camera={{
            fov: 46,
            near: 0.25,
            far: 240,
            position: [0, 17, 44],
          }}
          gl={{
            antialias: qualityPreset !== 'performance',
            alpha: false,
            powerPreference:
              qualityPreset === 'performance' ? 'low-power' : 'high-performance',
            stencil: false,
            depth: true,
          }}
          onCreated={handleCreated}
        >
          <Suspense fallback={null}>
            <WorldManager worldId={worldId} />
          </Suspense>
        </Canvas>
      </WorldErrorBoundary>
    </div>
  );
}

export default WorldCanvas;
