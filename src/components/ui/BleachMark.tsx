import type { SVGProps } from 'react';

interface BleachMarkProps extends SVGProps<SVGSVGElement> {
  accent?: string;
}

/**
 * Original geometric diamond-and-gate sigil evoking Soul Society architecture
 * and editorial crest framing.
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
      <path
        d="M16 2L30 16L16 30L2 16L16 2Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M16 7L25 16L16 25L7 16L16 7Z"
        stroke={accent}
        strokeWidth="1.25"
      />
      <path d="M16 11V21M11 16H21" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
