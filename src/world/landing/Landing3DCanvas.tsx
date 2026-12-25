'use client';

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { useUiStore } from '@/stores/ui-store';
import { detectWebGLSupport } from '@/world/engine/WebGLFallback';
import { getLandingQuality } from './landingConfig';
import { LandingScene } from './LandingScene';

export interface Landing3DCanvasProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  className?: string;
}

interface LandingErrorBoundaryProps {
  children: ReactNode;
}

interface LandingErrorBoundaryState {
  hasError: boolean;
}

/**
 * Local ErrorBoundary so any WebGL/shader runtime error gracefully falls back to `null`
 * (allowing the atmospheric CSS backdrop behind the canvas to remain spotless).
 */
class LandingErrorBoundary extends Component<
  LandingErrorBoundaryProps,
  LandingErrorBoundaryState
> {
  constructor(props: LandingErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): LandingErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Gracefully degraded to CSS atmospheric backdrop without throwing
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function Landing3DCanvas({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  className,
}: Landing3DCanvasProps): JSX.Element {
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const quality = getLandingQuality(qualityPreset);

  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState<boolean>(false);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  // Clean GPU & DOM event listener disposal on unmount
  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
      if (rendererRef.current) {
        rendererRef.current.renderLists.dispose();
        rendererRef.current = null;
      }
    };
  }, []);

  const handleCreated = useCallback((state: RootState) => {
    const { gl } = state;
    rendererRef.current = gl;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;

    cleanupListenersRef.current?.();

    const dom = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    dom.addEventListener('webglcontextlost', onContextLost, false);
    dom.addEventListener('webglcontextrestored', onContextRestored, false);

    cleanupListenersRef.current = () => {
      dom.removeEventListener('webglcontextlost', onContextLost, false);
      dom.removeEventListener('webglcontextrestored', onContextRestored, false);
    };
  }, []);

  if (!webglSupported || contextLost) {
    return <></>;
  }

  const containerClass = className
    ? `w-full h-full pointer-events-none select-none ${className}`
    : 'w-full h-full pointer-events-none select-none';

  return (
    <div className={containerClass} aria-hidden="true" data-landing-3d="active">
      <LandingErrorBoundary>
        <Canvas
          dpr={quality.dpr}
          camera={{
            fov: 46,
            near: 0.1,
            far: 220,
            position: [3.2, 2.6, 15.5],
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
            <LandingScene
              scrollProgressRef={scrollProgressRef}
              scrollVelocityRef={scrollVelocityRef}
              hoveredRealmRef={hoveredRealmRef}
              qualityPreset={qualityPreset}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </LandingErrorBoundary>
    </div>
  );
}

export default Landing3DCanvas;
