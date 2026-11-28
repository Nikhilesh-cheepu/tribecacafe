"use client";

/** Lightweight looping “Hi!” character — CSS only, no long scroll tracks */
export function HelloBuddy() {
  return (
    <div className="hello-buddy relative mx-auto h-[200px] w-[180px] md:h-[230px] md:w-[200px]" aria-hidden>
      <div className="hello-hi absolute -top-1 right-0 rounded-2xl bg-pink px-2.5 py-1 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(236,64,122,0.4)]">
        Hi!
      </div>
      <svg viewBox="0 0 200 240" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="hbSkin" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFD7B8" />
            <stop offset="100%" stopColor="#E0A87A" />
          </radialGradient>
        </defs>
        <g className="hello-bob">
          {/* legs */}
          <rect x="72" y="168" width="18" height="40" rx="9" fill="#1a1a1a" />
          <rect x="110" y="168" width="18" height="40" rx="9" fill="#1a1a1a" />
          <ellipse cx="81" cy="210" rx="12" ry="6" fill="#111" />
          <ellipse cx="119" cy="210" rx="12" ry="6" fill="#111" />
          {/* body */}
          <ellipse cx="100" cy="140" rx="42" ry="48" fill="#141414" stroke="#fff" strokeWidth="2" />
          <path
            d="M72 128 Q100 152 128 128 L124 162 Q100 174 76 162 Z"
            fill="#FFF3E6"
            stroke="#fff"
            strokeWidth="1.4"
          />
          <circle cx="88" cy="148" r="3.5" fill="#7CB342" />
          <circle cx="100" cy="154" r="3.5" fill="#EC407A" />
          <circle cx="112" cy="148" r="3.5" fill="#FFA726" />
          {/* left arm idle */}
          <g className="hello-arm-l" style={{ transformOrigin: "64px 118px" }}>
            <rect x="56" y="118" width="14" height="44" rx="7" fill="url(#hbSkin)" stroke="#3A2212" strokeWidth="1.5" />
            <circle cx="63" cy="164" r="9" fill="url(#hbSkin)" stroke="#3A2212" strokeWidth="1.5" />
          </g>
          {/* right arm wave */}
          <g className="hello-arm-r" style={{ transformOrigin: "136px 116px" }}>
            <rect x="130" y="116" width="14" height="44" rx="7" fill="url(#hbSkin)" stroke="#3A2212" strokeWidth="1.5" />
            <circle cx="137" cy="162" r="9" fill="url(#hbSkin)" stroke="#3A2212" strokeWidth="1.5" />
          </g>
          {/* head */}
          <circle cx="100" cy="72" r="36" fill="url(#hbSkin)" stroke="#3A2212" strokeWidth="2" />
          <path d="M64 66 Q80 42 100 40 Q120 42 136 66 Q128 48 100 46 Q72 48 64 66 Z" fill="#2B1B14" />
          <ellipse cx="92" cy="34" rx="4" ry="7" fill="#7CB342" transform="rotate(-18 92 34)" />
          <ellipse cx="108" cy="34" rx="4" ry="7" fill="#7CB342" transform="rotate(18 108 34)" />
          <circle cx="86" cy="78" r="7" fill="#EC407A" opacity="0.4" />
          <circle cx="114" cy="78" r="7" fill="#EC407A" opacity="0.4" />
          <ellipse cx="88" cy="70" rx="5" ry="7" fill="#1A120E" />
          <ellipse cx="112" cy="70" rx="5" ry="7" fill="#1A120E" />
          <circle cx="90" cy="68" r="1.8" fill="#fff" />
          <circle cx="114" cy="68" r="1.8" fill="#fff" />
          <path d="M90 88 Q100 96 110 88" fill="none" stroke="#1A120E" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
