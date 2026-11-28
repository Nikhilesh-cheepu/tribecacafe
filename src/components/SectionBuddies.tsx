"use client";

/** Compact cute humans — soft mittens, no stick arms */

function Mitten({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="0" rx="11" ry="13" fill="#F2C7A4" stroke="#B87848" strokeWidth="1.3" />
      <ellipse cx="-6" cy="4" rx="4" ry="5" fill="#E8B48A" stroke="#B87848" strokeWidth="1" />
    </g>
  );
}

export function BuddyWelcome({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-[150px] w-[130px] ${className}`} aria-hidden>
      <svg viewBox="0 0 160 190" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="skW" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFE8D0" />
            <stop offset="100%" stopColor="#E0A878" />
          </radialGradient>
          <filter id="dW" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#ec407a" floodOpacity="0.35" />
          </filter>
        </defs>
        <ellipse cx="80" cy="178" rx="36" ry="6" fill="#000" opacity="0.28" className="buddy-shadow" />
        <g className="buddy-float" filter="url(#dW)">
          <rect x="62" y="138" width="12" height="28" rx="6" fill="#151515" />
          <rect x="86" y="138" width="12" height="28" rx="6" fill="#151515" />
          <ellipse cx="80" cy="112" rx="32" ry="36" fill="#171717" />
          <path d="M58 98 Q80 118 102 98 L98 128 Q80 138 62 128 Z" fill="#FFF6EC" />
          <circle cx="70" cy="114" r="2.4" fill="#7CB342" />
          <circle cx="80" cy="118" r="2.4" fill="#EC407A" />
          <circle cx="90" cy="114" r="2.4" fill="#FFA726" />
          <Mitten x={48} y={118} />
          <g className="buddy-wave" style={{ transformOrigin: "112px 108px" }}>
            <Mitten x={112} y={108} flip />
          </g>
          <circle cx="80" cy="58" r="28" fill="url(#skW)" />
          <path d="M52 54 Q66 32 80 30 Q94 32 108 54 Q100 38 80 36 Q60 38 52 54 Z" fill="#2A1A12" />
          <circle cx="70" cy="60" r="5.5" fill="#EC407A" opacity="0.35" />
          <circle cx="90" cy="60" r="5.5" fill="#EC407A" opacity="0.35" />
          <ellipse cx="71" cy="55" rx="4" ry="5" fill="#1A120E" />
          <ellipse cx="89" cy="55" rx="4" ry="5" fill="#1A120E" />
          <circle cx="72.5" cy="53.5" r="1.3" fill="#fff" />
          <circle cx="90.5" cy="53.5" r="1.3" fill="#fff" />
          <path d="M72 68 Q80 74 88 68" fill="none" stroke="#1A120E" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export function BuddyChef({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-[150px] w-[130px] ${className}`} aria-hidden>
      <svg viewBox="0 0 160 190" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="skC" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFE8D0" />
            <stop offset="100%" stopColor="#E0A878" />
          </radialGradient>
          <filter id="dC" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#ffa726" floodOpacity="0.35" />
          </filter>
        </defs>
        <ellipse cx="80" cy="178" rx="36" ry="6" fill="#000" opacity="0.28" className="buddy-shadow" />
        <g className="buddy-float" filter="url(#dC)">
          <g className="buddy-hat">
            <ellipse cx="80" cy="28" rx="26" ry="7" fill="#fff" />
            <path d="M58 28 Q64 6 80 4 Q96 6 102 28 Z" fill="#fff" />
            <ellipse cx="80" cy="10" rx="7" ry="3.5" fill="#EC407A" />
          </g>
          <rect x="62" y="140" width="12" height="26" rx="6" fill="#151515" />
          <rect x="86" y="140" width="12" height="26" rx="6" fill="#151515" />
          <ellipse cx="80" cy="114" rx="32" ry="36" fill="#171717" />
          <path d="M58 100 Q80 122 102 100 L98 136 Q80 146 62 136 Z" fill="#FFF8F0" />
          <g className="buddy-stir" style={{ transformOrigin: "46px 112px" }}>
            <Mitten x={46} y={118} />
          </g>
          <g className="buddy-pan">
            <ellipse cx="32" cy="148" rx="18" ry="6" fill="#222" />
            <path d="M48 148 H62" stroke="#444" strokeWidth="2.5" strokeLinecap="round" />
            <circle className="buddy-steam" cx="28" cy="134" r="2.4" fill="#FFA726" />
            <circle className="buddy-steam buddy-steam-d" cx="36" cy="126" r="2" fill="#EC407A" />
          </g>
          <Mitten x={114} y={118} flip />
          <circle cx="80" cy="60" r="28" fill="url(#skC)" />
          <path d="M52 56 Q66 36 80 34 Q94 36 108 56 Q100 42 80 40 Q60 42 52 56 Z" fill="#2A1A12" />
          <ellipse cx="71" cy="57" rx="4" ry="5" fill="#1A120E" />
          <ellipse cx="89" cy="57" rx="4" ry="5" fill="#1A120E" />
          <circle cx="72.5" cy="55.5" r="1.3" fill="#fff" />
          <circle cx="90.5" cy="55.5" r="1.3" fill="#fff" />
          <path d="M72 70 Q80 76 88 70" fill="none" stroke="#1A120E" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export function BuddyTickets({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-[150px] w-[130px] ${className}`} aria-hidden>
      <svg viewBox="0 0 160 190" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="skT" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFE8D0" />
            <stop offset="100%" stopColor="#E0A878" />
          </radialGradient>
          <filter id="dT" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#7cb342" floodOpacity="0.35" />
          </filter>
        </defs>
        <ellipse cx="80" cy="178" rx="36" ry="6" fill="#000" opacity="0.28" className="buddy-shadow" />
        <g className="buddy-float" filter="url(#dT)">
          <rect x="62" y="140" width="12" height="26" rx="6" fill="#151515" />
          <rect x="86" y="140" width="12" height="26" rx="6" fill="#151515" />
          <ellipse cx="80" cy="114" rx="32" ry="36" fill="#122418" />
          <g className="buddy-tickets">
            <rect x="22" y="118" width="34" height="22" rx="4" fill="#FFF8F0" stroke="#333" strokeWidth="1.1" transform="rotate(-12 39 129)" />
            <rect x="28" y="124" width="34" height="22" rx="4" fill="#EC407A" stroke="#333" strokeWidth="1.1" transform="rotate(-3 45 135)" />
          </g>
          <Mitten x={48} y={128} />
          <Mitten x={114} y={118} flip />
          <circle cx="80" cy="58" r="28" fill="url(#skT)" />
          <path d="M52 54 Q66 32 80 30 Q94 32 108 54 Q100 38 80 36 Q60 38 52 54 Z" fill="#1A2A14" />
          <ellipse cx="71" cy="55" rx="4" ry="5" fill="#1A120E" />
          <ellipse cx="89" cy="55" rx="4" ry="5" fill="#1A120E" />
          <circle cx="72.5" cy="53.5" r="1.3" fill="#fff" />
          <circle cx="90.5" cy="53.5" r="1.3" fill="#fff" />
          <path d="M72 68 Q80 74 88 68" fill="none" stroke="#1A120E" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export function BuddySocial({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-[150px] w-[130px] ${className}`} aria-hidden>
      <svg viewBox="0 0 160 190" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="skS" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFE8D0" />
            <stop offset="100%" stopColor="#E0A878" />
          </radialGradient>
          <filter id="dS" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#42a5f5" floodOpacity="0.35" />
          </filter>
        </defs>
        <ellipse cx="80" cy="178" rx="36" ry="6" fill="#000" opacity="0.28" className="buddy-shadow" />
        <g className="buddy-float" filter="url(#dS)">
          <rect x="62" y="140" width="12" height="26" rx="6" fill="#151515" />
          <rect x="86" y="140" width="12" height="26" rx="6" fill="#151515" />
          <ellipse cx="80" cy="114" rx="32" ry="36" fill="#0d2137" />
          <Mitten x={48} y={118} />
          <g className="buddy-phone">
            <Mitten x={112} y={114} flip />
            <rect x="118" y="96" width="22" height="34" rx="4" fill="#111" stroke="#42A5F5" strokeWidth="1.3" />
            <rect x="121" y="101" width="16" height="22" rx="2" fill="#EC407A" />
          </g>
          <circle cx="80" cy="58" r="28" fill="url(#skS)" />
          <path d="M52 54 Q66 30 80 28 Q94 30 108 54 Q100 36 80 34 Q60 36 52 54 Z" fill="#1A1520" />
          <ellipse cx="71" cy="55" rx="4" ry="5" fill="#1A120E" />
          <ellipse cx="89" cy="55" rx="4" ry="5" fill="#1A120E" />
          <circle cx="72.5" cy="53.5" r="1.3" fill="#fff" />
          <circle cx="90.5" cy="53.5" r="1.3" fill="#fff" />
          <path d="M72 68 Q80 74 88 68" fill="none" stroke="#1A120E" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
