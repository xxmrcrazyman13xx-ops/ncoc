import { useId } from 'react';

interface SanctuaryPatternProps {
  /** 'light' tints with active theme accent; 'dark' tints softly in white/highlight for dark bands */
  tone?: 'light' | 'dark';
  /** 'crosses' renders a delicate cross-lattice; 'arches' renders soft sanctuary arch tracery */
  variant?: 'crosses' | 'arches';
  className?: string;
}

/**
 * Subtle repeating SVG background texture that replaces plain flat bands
 * while keeping readability crisp and adapting to every occasion theme.
 */
export function SanctuaryPattern({
  tone = 'light',
  variant = 'crosses',
  className = '',
}: SanctuaryPatternProps) {
  const rawId = useId();
  const patternId = `sanctuary-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const colorStyle =
    tone === 'dark' ? 'var(--occ-highlight)' : 'var(--occ-accent)';
  const baseOpacity = tone === 'dark' ? 'opacity-[0.075]' : 'opacity-[0.065]';

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden ${baseOpacity} ${className}`}
      style={{ color: colorStyle }}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {variant === 'crosses' ? (
            <pattern
              id={patternId}
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              {/* Delicate fine-line cross */}
              <path
                d="M32 23v18M25 29h14"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                fill="none"
              />
              {/* Tiny corner diamond dot */}
              <path
                d="M0 2L2 0L4 2L2 4Z"
                transform="translate(60, 60)"
                fill="currentColor"
                opacity="0.65"
              />
              <circle cx="0" cy="0" r="1.1" fill="currentColor" opacity="0.5" />
            </pattern>
          ) : (
            <pattern
              id={patternId}
              width="80"
              height="80"
              patternUnits="userSpaceOnUse"
            >
              {/* Soft gothic/sanctuary arch line */}
              <path
                d="M0 80 V44 C0 22 18 8 40 8 C62 8 80 22 80 44 V80"
                stroke="currentColor"
                strokeWidth="0.9"
                fill="none"
                opacity="0.7"
              />
              {/* Tiny apex cross */}
              <path
                d="M40 20v12M35 24h10"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeLinecap="round"
                fill="none"
              />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

interface CrossWatermarkProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'center';
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Architectural fine-line cross watermark with a gentle radiant halo ring
 * for framing quiet editorial sections without obstructing text.
 */
export function CrossWatermark({
  position = 'top-right',
  tone = 'light',
  size = 'md',
  className = '',
}: CrossWatermarkProps) {
  const posClasses: Record<NonNullable<CrossWatermarkProps['position']>, string> = {
    'top-right': '-top-8 -right-8 sm:-top-10 sm:-right-10',
    'top-left': '-top-8 -left-8 sm:-top-10 sm:-left-10',
    'bottom-right': '-bottom-10 -right-8 sm:-bottom-12 sm:-right-10',
    'bottom-left': '-bottom-10 -left-8 sm:-bottom-12 sm:-left-10',
    center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  };

  const sizeClasses: Record<NonNullable<CrossWatermarkProps['size']>, string> = {
    sm: 'w-40 h-40',
    md: 'w-56 h-56 sm:w-64 sm:h-64',
    lg: 'w-72 h-72 sm:w-80 sm:h-80',
  };

  const colorStyle =
    tone === 'dark' ? 'var(--occ-highlight)' : 'var(--occ-accent)';
  const opacityClass = tone === 'dark' ? 'opacity-[0.09]' : 'opacity-[0.075]';

  return (
    <div
      aria-hidden="true"
      className={`absolute pointer-events-none select-none ${posClasses[position]} ${sizeClasses[size]} ${opacityClass} ${className}`}
      style={{ color: colorStyle }}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Outer halo ring */}
        <circle
          cx="100"
          cy="100"
          r="84"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="1.1" />
        {/* Delicate cardinal rays */}
        <path
          d="M100 10V26M100 174V190M10 100H26M174 100H190M36 36L47 47M153 153L164 164M164 36L153 47M47 153L36 164"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        {/* Graceful thin cross */}
        <path
          d="M100 44V156M68 78H132"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Inner fine serif tips */}
        <path
          d="M94 44H106M94 156H106M68 72V84M132 72V84"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

interface SectionDividerProps {
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Centered minimalist cross ornament framed by fine fading hairlines.
 */
export function SectionDivider({
  tone = 'light',
  className = '',
}: SectionDividerProps) {
  const colorStyle =
    tone === 'dark' ? 'var(--occ-highlight)' : 'var(--occ-accent)';
  const lineBg =
    tone === 'dark'
      ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45))'
      : 'linear-gradient(90deg, transparent, var(--occ-accent))';
  const lineBgReverse =
    tone === 'dark'
      ? 'linear-gradient(90deg, rgba(255,255,255,0.45), transparent)'
      : 'linear-gradient(90deg, var(--occ-accent), transparent)';

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 my-3 ${className}`}
      style={{ color: colorStyle }}
    >
      <span
        className="h-px w-12 sm:w-16 opacity-45"
        style={{ background: lineBg }}
      />
      <svg
        viewBox="0 0 16 16"
        className="w-3.5 h-3.5 shrink-0 opacity-85"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 1.5V14.5M3.5 5.5H12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className="h-px w-12 sm:w-16 opacity-45"
        style={{ background: lineBgReverse }}
      />
    </div>
  );
}

/**
 * Subtle corner ornament for the Daily Bible Verse devotional frame.
 */
export function DevotionalCorner({
  corner,
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const pos: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-2.5 left-2.5',
    tr: 'top-2.5 right-2.5 -scale-x-100',
    bl: 'bottom-2.5 left-2.5 -scale-y-100',
    br: 'bottom-2.5 right-2.5 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={`absolute w-5 h-5 pointer-events-none opacity-55 ${pos[corner]}`}
      style={{ color: 'var(--occ-accent)' }}
    >
      <path
        d="M2 22V4a2 2 0 0 1 2-2h18"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="6.5" cy="6.5" r="1.15" fill="currentColor" />
    </svg>
  );
}
