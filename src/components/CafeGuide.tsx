"use client";

import { motion, useSpring, useTransform, type MotionValue } from "framer-motion";

type Props = {
  progress: MotionValue<number>;
  className?: string;
};

const C = {
  fur: "#C4783A",
  furDeep: "#8B4E22",
  furLight: "#E8B07A",
  belly: "#F3E0C8",
  stroke: "#3A2212",
  nose: "#2A1810",
  cream: "#FFF6EA",
  green: "#7CB342",
  pink: "#EC407A",
  blue: "#42A5F5",
  orange: "#FFA726",
  white: "#FFFFFF",
};

/** flight corridors: rest → fly wave → land */
const KEYS = [0, 0.1, 0.14, 0.26, 0.32, 0.36, 0.48, 0.54, 0.58, 0.7, 0.76, 0.8, 1] as const;

function flying(v: number) {
  return (
    (v > 0.11 && v < 0.3) ||
    (v > 0.35 && v < 0.52) ||
    (v > 0.57 && v < 0.74)
  );
}

/**
 * Cute cafe fawn — welcome pose, then Superman dive on scroll
 * with wavy flight until the next stop.
 */
export function CafeGuide({ progress, className = "" }: Props) {
  const p = useSpring(progress, { stiffness: 70, damping: 18, mass: 0.4 });

  // Big at start → shrink in flight → settle mid-size at stops
  const scale = useTransform(
    p,
    [...KEYS],
    [1.28, 1.28, 0.72, 0.72, 1, 0.72, 0.72, 1, 0.72, 0.72, 1, 1, 1],
  );

  // Wave path across the sticky viewport (px)
  const x = useTransform(p, (v) => {
    if (v <= 0.1) return 0;
    if (v < 0.32) {
      const t = (v - 0.1) / 0.22;
      return Math.sin(t * Math.PI * 2.2) * 110;
    }
    if (v < 0.36) return 0;
    if (v < 0.54) {
      const t = (v - 0.36) / 0.18;
      return Math.sin(t * Math.PI * 2.4 + 0.6) * -120;
    }
    if (v < 0.58) return 0;
    if (v < 0.76) {
      const t = (v - 0.58) / 0.18;
      return Math.sin(t * Math.PI * 2.1 + 1.1) * 100;
    }
    return 0;
  });

  const y = useTransform(p, (v) => {
    if (v <= 0.1) return Math.sin(v * 40) * 4;
    if (v < 0.32) {
      const t = (v - 0.1) / 0.22;
      // dive up then settle
      return -40 + Math.sin(t * Math.PI) * -160 + Math.sin(t * Math.PI * 3) * 28;
    }
    if (v < 0.36) return 8;
    if (v < 0.54) {
      const t = (v - 0.36) / 0.18;
      return -20 + Math.sin(t * Math.PI) * -150 + Math.sin(t * Math.PI * 3.2) * 32;
    }
    if (v < 0.58) return 8;
    if (v < 0.76) {
      const t = (v - 0.58) / 0.18;
      return -20 + Math.sin(t * Math.PI) * -140 + Math.sin(t * Math.PI * 2.8) * 26;
    }
    return Math.sin(v * 30) * 3;
  });

  // Superman tilt while flying
  const rotate = useTransform(p, (v) => {
    if (!flying(v)) return Math.sin(v * 20) * 2;
    const local =
      v < 0.32 ? (v - 0.1) / 0.22 : v < 0.54 ? (v - 0.36) / 0.18 : (v - 0.58) / 0.18;
    return -28 + Math.sin(local * Math.PI * 2) * 12;
  });

  // Arms: wave hello at start → Superman forward dive while flying → settle
  const armL = useTransform(p, (v) => {
    if (v < 0.1) return 22 + Math.sin(v * 70) * 20;
    if (flying(v)) return -95 + Math.sin(v * 40) * 6;
    if (v < 0.54) return -28 + Math.sin(v * 60) * 18; // cook stir
    return -14;
  });
  const armR = useTransform(p, (v) => {
    if (v < 0.1) return -28 + Math.sin(v * 80) * 34; // big wave
    if (flying(v)) return -100 + Math.sin(v * 40 + 1) * 6;
    return 12;
  });
  const legL = useTransform(p, (v) => (flying(v) ? 28 : 6 + Math.sin(v * 25) * 4));
  const legR = useTransform(p, (v) => (flying(v) ? -8 : -4 + Math.sin(v * 25 + 1) * 4));
  const earL = useTransform(p, (v) => (flying(v) ? -28 : -10 + Math.sin(v * 28) * 6));
  const earR = useTransform(p, (v) => (flying(v) ? 28 : 10 + Math.sin(v * 28 + 0.7) * 6));
  const tail = useTransform(p, (v) => (flying(v) ? Math.sin(v * 70) * 28 : Math.sin(v * 40) * 12));

  const showCook = useTransform(p, [0.3, 0.34, 0.5, 0.54], [0, 1, 1, 0]);
  const showTickets = useTransform(p, [0.52, 0.56, 0.68, 0.72], [0, 1, 1, 0]);
  const showSocial = useTransform(p, [0.78, 0.84, 1], [0, 1, 1]);
  const trailOpacity = useTransform(p, (v) => (flying(v) ? 0.55 : 0));
  const steamY = useTransform(p, (v) => -10 - Math.sin(v * 55) * 12);
  const ticketFan = useTransform(p, (v) => 12 + Math.sin(v * 40) * 7);
  const ticketFanNeg = useTransform(ticketFan, (v) => -v);
  const shadowOpacity = useTransform(p, (v) => (flying(v) ? 0.08 : 0.28));

  return (
    <motion.div
      style={{ x, y, scale, rotate }}
      className={`relative h-[300px] w-[300px] md:h-[380px] md:w-[380px] ${className}`}
    >
      {/* speed streaks while Superman-flying */}
      <motion.div
        style={{ opacity: trailOpacity }}
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <span className="absolute top-[18%] left-[8%] h-1 w-16 rounded-full bg-pink/50 blur-[1px]" />
        <span className="absolute top-[38%] left-[2%] h-1 w-24 rounded-full bg-blue/40 blur-[1px]" />
        <span className="absolute top-[58%] left-[12%] h-1 w-14 rounded-full bg-orange/45 blur-[1px]" />
        <span className="absolute top-[28%] right-[6%] h-1 w-20 rounded-full bg-green/40 blur-[1px]" />
      </motion.div>

      <svg viewBox="0 0 300 320" className="h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="fawnFur" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={C.furLight} />
            <stop offset="55%" stopColor={C.fur} />
            <stop offset="100%" stopColor={C.furDeep} />
          </radialGradient>
          <radialGradient id="fawnBelly" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFF9F0" />
            <stop offset="100%" stopColor={C.belly} />
          </radialGradient>
          <radialGradient id="fawnCheek" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.pink} stopOpacity="0.75" />
            <stop offset="100%" stopColor={C.pink} stopOpacity="0" />
          </radialGradient>
          <filter id="fawnGlow" x="-35%" y="-25%" width="170%" height="170%">
            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#ec407a" floodOpacity="0.22" />
          </filter>
        </defs>

        <motion.ellipse
          cx="150"
          cy="298"
          rx="72"
          ry="11"
          fill="rgba(0,0,0,0.4)"
          style={{ opacity: shadowOpacity }}
        />

        <g filter="url(#fawnGlow)">
          <motion.g style={{ rotate: legL }} transform="translate(112 220)">
            <ellipse cx="0" cy="18" rx="11" ry="22" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="38" rx="13" ry="8" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="0" cy="40" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
          </motion.g>
          <motion.g style={{ rotate: legR }} transform="translate(188 220)">
            <ellipse cx="0" cy="18" rx="11" ry="22" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="38" rx="13" ry="8" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="0" cy="40" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
          </motion.g>

          <motion.g style={{ rotate: tail }} transform="translate(150 212)">
            <ellipse cx="50" cy="8" rx="16" ry="10" fill={C.white} stroke={C.stroke} strokeWidth="2" />
          </motion.g>

          <g transform="translate(150 185)">
            <ellipse cx="0" cy="0" rx="58" ry="66" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2.4" />
            <ellipse cx="0" cy="10" rx="38" ry="42" fill="url(#fawnBelly)" />
            <circle cx="-16" cy="6" r="4" fill={C.green} />
            <circle cx="0" cy="14" r="4" fill={C.pink} />
            <circle cx="16" cy="6" r="4" fill={C.orange} />
          </g>

          {/* hands — Superman stretch when flying */}
          <motion.g style={{ rotate: armL }} transform="translate(94 155)">
            <ellipse cx="0" cy="28" rx="12" ry="30" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="56" rx="14" ry="11" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="56" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="0" cy="58" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="5" cy="56" r="2.4" fill={C.pink} opacity="0.75" />
          </motion.g>
          <motion.g style={{ rotate: armR }} transform="translate(206 153)">
            <ellipse cx="0" cy="28" rx="12" ry="30" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="56" rx="14" ry="11" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="56" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="0" cy="58" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="5" cy="56" r="2.4" fill={C.pink} opacity="0.75" />
          </motion.g>

          <g transform="translate(150 95)">
            <motion.g style={{ rotate: earL }} transform="translate(-28 -28)">
              <ellipse cx="0" cy="-18" rx="16" ry="28" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
              <ellipse cx="0" cy="-16" rx="8" ry="16" fill={C.pink} opacity="0.55" />
            </motion.g>
            <motion.g style={{ rotate: earR }} transform="translate(28 -28)">
              <ellipse cx="0" cy="-18" rx="16" ry="28" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
              <ellipse cx="0" cy="-16" rx="8" ry="16" fill={C.pink} opacity="0.55" />
            </motion.g>
            <path d="M-22 -42 Q-36 -70 -10 -60" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M22 -42 Q36 -70 10 -60" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="-16" cy="-58" rx="6" ry="9" fill={C.green} transform="rotate(-30 -16 -58)" />
            <ellipse cx="16" cy="-58" rx="6" ry="9" fill={C.green} transform="rotate(30 16 -58)" />

            <circle cx="0" cy="0" r="46" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2.4" />
            <ellipse cx="0" cy="10" rx="28" ry="22" fill="url(#fawnBelly)" opacity="0.85" />
            <circle cx="-22" cy="8" r="12" fill="url(#fawnCheek)" />
            <circle cx="22" cy="8" r="12" fill="url(#fawnCheek)" />
            <ellipse cx="-15" cy="-4" rx="8" ry="10" fill={C.stroke} />
            <ellipse cx="15" cy="-4" rx="8" ry="10" fill={C.stroke} />
            <circle cx="-13" cy="-7" r="3" fill={C.white} />
            <circle cx="17" cy="-7" r="3" fill={C.white} />
            <ellipse cx="0" cy="16" rx="14" ry="11" fill={C.cream} stroke={C.stroke} strokeWidth="1.6" />
            <ellipse cx="0" cy="14" rx="6" ry="4.5" fill={C.nose} />
            <path d="M-8 26 Q0 32 8 26" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>

          <motion.g style={{ opacity: showCook }} transform="translate(70 205)">
            <ellipse cx="0" cy="0" rx="26" ry="8" fill="#2a2a2a" stroke={C.stroke} strokeWidth="2" />
            <path d="M26 0 H46" stroke={C.stroke} strokeWidth="3.2" strokeLinecap="round" />
            <motion.circle style={{ y: steamY }} cx="-6" cy="-14" r="4" fill={C.orange} opacity="0.6" />
            <motion.circle style={{ y: steamY }} cx="6" cy="-26" r="3.5" fill={C.pink} opacity="0.55" />
          </motion.g>

          <motion.g style={{ opacity: showTickets }} transform="translate(150 168)">
            <motion.g style={{ rotate: ticketFanNeg }}>
              <Ticket color={C.pink} label="FOLK" x={-10} />
            </motion.g>
            <Ticket color={C.orange} label="WEEK" x={0} y={-6} />
            <motion.g style={{ rotate: ticketFan }}>
              <Ticket color={C.blue} label="SUN" x={10} />
            </motion.g>
          </motion.g>

          <motion.g style={{ opacity: showSocial }}>
            <g transform="translate(228 118)">
              <rect x="-17" y="-17" width="34" height="34" rx="10" fill={C.pink} />
              <rect x="-9" y="-9" width="18" height="18" rx="5" fill="none" stroke="#fff" strokeWidth="2.4" />
              <circle cx="8" cy="-8" r="2.2" fill="#fff" />
            </g>
            <g transform="translate(228 164)">
              <circle cx="0" cy="0" r="17" fill="#fff" />
              <path
                d="M0 -10 C-8 -10 -12 -5 -12 2 C-12 9 0 16 0 16 C0 16 12 9 12 2 C12 -5 8 -10 0 -10 Z"
                fill={C.blue}
              />
              <circle cx="0" cy="1" r="3.5" fill="#fff" />
            </g>
          </motion.g>
        </g>
      </svg>
    </motion.div>
  );
}

function Ticket({
  color,
  label,
  x = 0,
  y = 0,
}: {
  color: string;
  label: string;
  x?: number;
  y?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-20" y="0" width="40" height="52" rx="6" fill={C.cream} stroke={C.stroke} strokeWidth="1.6" />
      <rect x="-14" y="5" width="28" height="7" rx="2" fill={color} />
      <text
        x="0"
        y="26"
        textAnchor="middle"
        fill={C.stroke}
        fontSize="7.5"
        fontFamily="system-ui,sans-serif"
        fontWeight="800"
      >
        {label}
      </text>
    </g>
  );
}
