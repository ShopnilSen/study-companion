'use client';

import { cn } from './ui';

const MARKS: Record<string, React.ReactNode> = {
  chiral: (
    <>
      <path d="M50 22 L72 62 L28 62 Z" />
      <path d="M50 22 L50 62" opacity="0.5" />
      <path d="M28 62 L72 62" opacity="0.5" />
      <circle cx="50" cy="42" r="4" />
      <path d="M36 76 L64 76" opacity="0.6" />
    </>
  ),
  logic: (
    <>
      <path d="M50 20 L70 32 L70 56 L50 68 L30 56 L30 32 Z" />
      <path d="M50 32 L58 38 L58 52 L50 58 L42 52 L42 38 Z" opacity="0.6" />
      <circle cx="50" cy="44" r="3.5" />
      <path d="M50 68 L50 80" opacity="0.5" />
    </>
  ),
  argument: (
    <>
      <path d="M30 30 H70" />
      <path d="M30 30 V70" opacity="0.55" />
      <path d="M70 30 V70" opacity="0.55" />
      <path d="M38 44 H62" opacity="0.75" />
      <path d="M38 54 H56" opacity="0.75" />
      <path d="M38 64 H48" opacity="0.75" />
      <circle cx="70" cy="30" r="3" />
    </>
  ),
  equilibrium: (
    <>
      <path d="M28 40 Q50 24 72 40" />
      <path d="M28 48 Q50 64 72 48" opacity="0.7" />
      <path d="M50 26 V74" opacity="0.5" />
      <circle cx="50" cy="44" r="3.5" />
      <path d="M34 64 H66" opacity="0.6" />
    </>
  ),
  memory: (
    <>
      <circle cx="50" cy="46" r="18" />
      <circle cx="50" cy="46" r="9" opacity="0.6" />
      <path d="M50 20 V32" opacity="0.6" />
      <path d="M50 60 V74" opacity="0.6" />
      <path d="M24 46 H36" opacity="0.6" />
      <path d="M64 46 H76" opacity="0.6" />
      <circle cx="50" cy="46" r="2.5" />
    </>
  ),
};

export function BossArt({
  sigil,
  color,
  size = 120,
  className,
  dim,
}: {
  sigil: string;
  color: string;
  size?: number;
  className?: string;
  dim?: boolean;
}) {
  const mark = MARKS[sigil] ?? MARKS.logic;
  return (
    <div
      className={cn('boss-art', dim && 'dim', className)}
      style={{ width: size, height: size, color }}
      aria-hidden
    >
      <span className="boss-art-halo" style={{ borderColor: color }} />
      <span className="boss-art-ring" style={{ borderColor: color }} />
      <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor">
        <g strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {mark}
        </g>
      </svg>
      <span className="boss-art-spark s1" style={{ background: color }} />
      <span className="boss-art-spark s2" style={{ background: color }} />
      <span className="boss-art-spark s3" style={{ background: color }} />
    </div>
  );
}
