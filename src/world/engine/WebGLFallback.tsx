'use client';

import React, { Component, type JSX, type ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, BookOpen, RotateCcw } from 'lucide-react';
import { useWorldStore } from '@/stores/world-store';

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

export interface WebGLFallbackCardProps {
  reason?: string;
  onRetry?: () => void;
}

export function WebGLFallbackCard({
  reason = 'WebGL 3D rendering is unavailable or was interrupted on this device.',
  onRetry,
}: WebGLFallbackCardProps): JSX.Element {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070707] px-6 py-12 text-[#F5F5F5]"
      role="alert"
      aria-live="polite"
    >
      {/* Subtle moonlit crimson radial vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(181, 18, 36, 0.16) 0%, rgba(17, 17, 17, 0.65) 48%, rgba(7, 7, 7, 0.98) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-lg border border-[#303030] bg-[#111111]/95 p-7 shadow-2xl backdrop-blur-md sm:p-9">
        {/* Top crimson accent hairline */}
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#303030] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#B51224]/60 bg-[#B51224]/15 text-[#B51224]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono-label text-[11px] tracking-[0.18em] text-[#B51224]">
                WEBGL ENGINE INTERRUPTED
              </p>
              <h2 className="font-heading mt-0.5 text-xl tracking-wider text-[#F5F5F5] uppercase">
                Seireitei 3D Viewport Unavailable
              </h2>
            </div>
          </div>
          <span className="font-jp hidden text-xs tracking-widest text-[#A0A0A0] sm:inline">
            霊圧遮断
          </span>
        </div>

        <p className="text-sm leading-relaxed text-[#A0A0A0]">{reason}</p>

        <div className="mt-4 border-l-2 border-[#B51224] bg-[#1A1A1A]/75 px-4 py-3 text-xs leading-relaxed text-[#D0D0D0]">
          The complete <strong className="text-[#F5F5F5]">BLEACH: Requiem of Souls</strong>{' '}
          Archive Mode — characters, Zanpakuto dossiers, locations, and chronicles — works
          smoothly without WebGL.
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 border border-[#B51224] bg-[#B51224] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-[#8E0E1C]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retry 3D Engine
            </button>
          ) : null}

          <Link
            href="/characters"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-[#303030] bg-[#1A1A1A] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:border-[#F5F5F5]/60 hover:bg-[#232323]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Open Archive Mode
          </Link>
        </div>
      </div>
    </div>
  );
}

interface WorldErrorBoundaryProps {
  children: ReactNode;
  onRetry: () => void;
  resetKey: number;
}

interface WorldErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class WorldErrorBoundary extends Component<
  WorldErrorBoundaryProps,
  WorldErrorBoundaryState
> {
  constructor(props: WorldErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): WorldErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error?.message ||
        'An unexpected 3D rendering error occurred while initializing Seireitei.',
    };
  }

  componentDidCatch(error: Error): void {
    const worldStore = useWorldStore.getState();
    worldStore.setWebglSupported(false);
    worldStore.setLoadingState({
      isLoading: false,
      loadError: error?.message ?? 'WebGL rendering failure',
    });
  }

  componentDidUpdate(prevProps: WorldErrorBoundaryProps): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: null });
    this.props.onRetry();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <WebGLFallbackCard
          reason={
            this.state.errorMessage ??
            'The 3D viewport encountered a WebGL runtime error.'
          }
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}
