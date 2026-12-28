import type { SVGProps } from 'react';

interface BleachMarkProps extends SVGProps<SVGSVGElement> {
  accent?: string;
}

/**
 * Original razor-cut Soul Society crest evoking Shinigami combat-pass geometry
 * and Tite Kubo manga volume framing.
 */
export function BleachMark({
  accent = '#B51224',
  className = 'h-6 w-6',
  ...props
}: BleachMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Outer angular Soul Society diamond crest */}
      <path
        d="M16 2L30 16L16 30L2 16L16 2Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {/* Inner recessed seal frame */}
      <path
        d="M16 8.5L23.5 16L16 23.5L8.5 16L16 8.5Z"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      {/* Razor crimson blade-slash diagonal cut */}
      <path
        d="M6.5 25.5L25.5 6.5"
        stroke={accent}
        strokeWidth="2.1"
        strokeLinecap="square"
      />
      {/* Counter-edge spiritual cross mark */}
      <path
        d="M12.5 12.5L19.5 19.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}
