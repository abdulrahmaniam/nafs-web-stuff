import React from 'react';

export function SanctuaryEmblemSvg({ className = 'w-8 h-8 text-nw-primary' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 4C11.5 4 7 9.5 7 15.5V28H29V15.5C29 9.5 24.5 4 18 4Z" />
      <path d="M13 28V20.5C13 17.5 15.2 15 18 15C20.8 15 23 17.5 23 20.5V28" />
      <path d="M18 9V11" />
    </svg>
  );
}

export function CourtyardSvg({
  tier,
  className = 'w-full max-w-[260px] h-28 text-nw-primary',
}: {
  tier: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 128"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={`Courtyard at Tier ${tier}`}
    >
      {/* Horizon ground line */}
      <path d="M24 112H256" className="text-nw-outline-variant" stroke="currentColor" />
      {/* Tier 1: Foundation stone terrace */}
      <path d="M44 112V104H236V112" />

      {/* Tier 2+: Courtyard walls & arched doorway + windows */}
      {tier >= 2 && (
        <>
          <path d="M56 104V58H224V104" />
          <path d="M122 104V78C122 68 130 61 140 61C150 61 158 68 158 78V104" />
          <path d="M80 86V76C80 71 84 68 88 68C92 68 96 71 96 76V86H80Z" />
          <path d="M184 86V76C184 71 188 68 192 68C196 68 200 71 200 76V86H184Z" />
        </>
      )}

      {/* Tier 3+: Roof & Sanctuary Dome */}
      {tier >= 3 && (
        <>
          <path d="M46 58L140 24L234 58" />
          <path d="M118 40C118 27 128 18 140 18C152 18 162 27 162 40" />
          <path d="M140 12V18" />
        </>
      )}

      {/* Tier 4+: Courtyard Trees / Garden */}
      {tier >= 4 && (
        <>
          <path d="M36 112V82" />
          <path d="M36 88C28 84 26 76 32 70C36 66 42 68 44 74C47 80 42 86 36 88Z" />
          <path d="M244 112V82" />
          <path d="M244 88C252 84 254 76 248 70C244 66 238 68 236 74C233 80 238 86 244 88Z" />
        </>
      )}

      {/* Tier 5: Oasis Crescent & Courtyard Fountain Ripples */}
      {tier >= 5 && (
        <>
          <path d="M108 118C124 115 156 115 172 118" className="text-nw-outline-variant" />
          <path d="M214 24a6 6 0 0 0 8 8 8 8 0 1 1-8-8Z" />
        </>
      )}
    </svg>
  );
}

export function PanicToolSvg({ className = 'w-40 h-20 text-nw-primary' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="90" cy="48" r="32" className="text-nw-outline-variant" stroke="currentColor" />
      <circle cx="90" cy="48" r="20" />
      <circle cx="90" cy="48" r="8" />
      <path d="M24 72C44 58 62 78 90 66C118 54 136 74 156 62" />
    </svg>
  );
}

export function UrgeToolSvg({ className = 'w-40 h-20 text-nw-primary' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M28 72H152" className="text-nw-outline-variant" stroke="currentColor" />
      <path d="M46 72C60 36 80 28 90 28C100 28 120 36 134 72" />
      <path d="M90 16V28" />
      <path d="M68 72V56C68 48 78 42 90 42C102 42 112 48 112 56V72" />
    </svg>
  );
}

export function ExcuseToolSvg({ className = 'w-40 h-20 text-nw-primary' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="34"
        y="24"
        width="48"
        height="48"
        rx="10"
        className="text-nw-outline-variant"
        stroke="currentColor"
      />
      <path d="M50 48H66" />
      <path d="M88 48H102" />
      <path d="M97 42L103 48L97 54" />
      <rect x="108" y="24" width="44" height="48" rx="10" />
      <path d="M122 48L128 54L140 42" />
    </svg>
  );
}
