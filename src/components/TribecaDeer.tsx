"use client";

export type DeerMood = "hi" | "chef" | "tickets";

type Props = {
  mood?: DeerMood;
  className?: string;
};

/** Cute stag inspired by Tribeca crest — loops by mood while idle */
export function TribecaDeer({ mood = "hi", className = "" }: Props) {
  const chef = mood === "chef" || mood === "tickets" ? 1 : 0;
  const showTickets = mood === "tickets";

  return (
    <div
      className={`tribeca-deer relative ${className}`}
      data-mood={mood}
      aria-hidden
    >
      {mood === "hi" ? (
        <div className="deer-hi absolute -top-1 right-0 z-10 rounded-2xl bg-pink px-2.5 py-1 text-xs font-extrabold text-white shadow-md">
          Hi!
        </div>
      ) : null}

      <svg viewBox="0 0 220 270" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="deerFur" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F0C090" />
            <stop offset="50%" stopColor="#D4894A" />
            <stop offset="100%" stopColor="#8B4E22" />
          </radialGradient>
        </defs>

        <g className={mood === "hi" ? "deer-bob" : mood === "chef" ? "deer-cook-bob" : "deer-ticket-bob"}>
          {/* chef hat */}
          <g opacity={chef} className={mood === "chef" ? "deer-hat-wiggle" : undefined}>
            <ellipse cx="110" cy="40" rx="36" ry="11" fill="#fff" stroke="#1A120E" strokeWidth="1.5" />
            <path
              d="M80 40 Q86 4 110 2 Q134 4 140 40 Z"
              fill="#fff"
              stroke="#1A120E"
              strokeWidth="1.5"
            />
            <ellipse cx="110" cy="12" rx="11" ry="5.5" fill="#EC407A" />
          </g>

          {/* antlers / leaves — softer when chef */}
          <g opacity={mood === "hi" ? 1 : 0.35}>
            <path
              d="M78 58 Q62 28 88 38"
              fill="none"
              stroke="#3A2212"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M142 58 Q158 28 132 38"
              fill="none"
              stroke="#3A2212"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <ellipse cx="84" cy="34" rx="5" ry="8" fill="#7CB342" transform="rotate(-24 84 34)" />
            <ellipse cx="136" cy="34" rx="5" ry="8" fill="#7CB342" transform="rotate(24 136 34)" />
          </g>

          {/* legs */}
          <rect x="82" y="198" width="16" height="40" rx="8" fill="#1a1a1a" />
          <rect x="122" y="198" width="16" height="40" rx="8" fill="#1a1a1a" />
          <ellipse cx="90" cy="240" rx="12" ry="6" fill="#F3E0C8" stroke="#3A2212" strokeWidth="1.2" />
          <ellipse cx="130" cy="240" rx="12" ry="6" fill="#F3E0C8" stroke="#3A2212" strokeWidth="1.2" />

          {/* body */}
          <ellipse cx="110" cy="160" rx="50" ry="54" fill="url(#deerFur)" stroke="#3A2212" strokeWidth="2" />
          <ellipse cx="110" cy="168" rx="32" ry="36" fill="#FFF1E0" opacity="0.95" />

          {/* apron */}
          <g opacity={chef}>
            <path
              d="M80 145 Q110 175 140 145 L136 192 Q110 206 84 192 Z"
              fill="#FFF8F0"
              stroke="#3A2212"
              strokeWidth="1.4"
            />
            <circle cx="98" cy="168" r="3.5" fill="#7CB342" />
            <circle cx="110" cy="174" r="3.5" fill="#EC407A" />
            <circle cx="122" cy="168" r="3.5" fill="#FFA726" />
          </g>

          {/* left arm */}
          <g
            className={mood === "chef" ? "deer-stir" : undefined}
            style={{ transformOrigin: "68px 135px" }}
          >
            <rect x="56" y="132" width="15" height="48" rx="7.5" fill="url(#deerFur)" stroke="#3A2212" strokeWidth="1.5" />
            <circle cx="63" cy="182" r="9" fill="#F3E0C8" stroke="#3A2212" strokeWidth="1.4" />
          </g>

          {/* right arm */}
          <g
            className={mood === "hi" ? "deer-arm-wave" : undefined}
            style={{ transformOrigin: "152px 132px" }}
          >
            <rect x="149" y="130" width="15" height="48" rx="7.5" fill="url(#deerFur)" stroke="#3A2212" strokeWidth="1.5" />
            <circle cx="156" cy="180" r="9" fill="#F3E0C8" stroke="#3A2212" strokeWidth="1.4" />
          </g>

          {/* pan + steam when chef */}
          {mood === "chef" ? (
            <g className="deer-pan">
              <ellipse cx="52" cy="196" rx="24" ry="8" fill="#2a2a2a" stroke="#3A2212" strokeWidth="1.5" />
              <path d="M74 196 H92" stroke="#3A2212" strokeWidth="3.2" strokeLinecap="round" />
              <circle className="deer-steam" cx="44" cy="178" r="3.2" fill="#FFA726" />
              <circle className="deer-steam deer-steam-2" cx="56" cy="168" r="2.6" fill="#EC407A" />
              <circle className="deer-steam deer-steam-3" cx="66" cy="176" r="2.2" fill="#7CB342" />
            </g>
          ) : null}

          {/* ticket stack when tickets mood */}
          {showTickets ? (
            <g className="deer-hold-tickets">
              <rect
                x="28"
                y="168"
                width="44"
                height="28"
                rx="5"
                fill="#FFF8F0"
                stroke="#3A2212"
                strokeWidth="1.4"
                transform="rotate(-18 50 182)"
              />
              <rect
                x="34"
                y="174"
                width="44"
                height="28"
                rx="5"
                fill="#EC407A"
                stroke="#3A2212"
                strokeWidth="1.4"
                transform="rotate(-8 56 188)"
              />
              <text x="42" y="192" fontSize="8" fontWeight="700" fill="#fff">
                TC
              </text>
            </g>
          ) : null}

          {/* head */}
          <circle cx="110" cy="78" r="42" fill="url(#deerFur)" stroke="#3A2212" strokeWidth="2" />
          <ellipse cx="110" cy="92" rx="24" ry="17" fill="#FFF1E0" opacity="0.9" />
          <circle cx="90" cy="86" r="9" fill="#EC407A" opacity="0.38" />
          <circle cx="130" cy="86" r="9" fill="#EC407A" opacity="0.38" />
          <ellipse cx="94" cy="74" rx="7" ry="9" fill="#1A120E" />
          <ellipse cx="126" cy="74" rx="7" ry="9" fill="#1A120E" />
          <circle cx="96" cy="71" r="2.2" fill="#fff" />
          <circle cx="128" cy="71" r="2.2" fill="#fff" />
          <ellipse cx="110" cy="94" rx="11" ry="7.5" fill="#F4EEE4" stroke="#3A2212" strokeWidth="1.2" />
          <ellipse cx="110" cy="92" rx="5" ry="3.5" fill="#2A1810" />
          <path
            d="M98 104 Q110 114 122 104"
            fill="none"
            stroke="#1A120E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
