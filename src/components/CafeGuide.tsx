"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

type Props = {
  progress: MotionValue<number>;
};

const C = {
  skin: "#F2C7A4",
  skinDeep: "#E0A87A",
  hair: "#2B1B14",
  shirt: "#1A1A1A",
  stroke: "#1A120E",
  green: "#7CB342",
  pink: "#EC407A",
  blue: "#42A5F5",
  orange: "#FFA726",
  cream: "#FFF8F0",
  white: "#FFFFFF",
};

function inFlight(v: number) {
  return v > 0.08 && v < 0.42;
}

/** Cute barista — Hi! loop at top, then Superman dive DOWN on scroll. */
export function CafeGuide({ progress }: Props) {
  const p = useSpring(progress, { stiffness: 80, damping: 22, mass: 0.45 });
  const idle = useMotionValue(0);
  const steamY = useMotionValue(0);
  const armLHi = useMotionValue(-40);
  const armRHi = useMotionValue(200);

  useAnimationFrame((t) => {
    const v = progress.get();
    const sec = t / 1000;
    steamY.set(-8 - Math.sin(sec * 5) * 10);
    if (v < 0.08) {
      idle.set(Math.sin(sec * 3) * 7);
      armLHi.set(-35 + Math.sin(sec * 7.5) * 42);
      armRHi.set(195 + Math.sin(sec * 7) * 28);
    } else {
      idle.set(0);
    }
  });

  const flightY = useTransform(p, (v) => {
    if (v < 0.08) return -130;
    if (v < 0.42) {
      const t = (v - 0.08) / 0.34;
      return -130 + t * 360 + Math.sin(t * Math.PI * 3) * 30;
    }
    if (v < 0.6) return 210;
    if (v < 0.78) return 200;
    return 195;
  });

  const y = useTransform([flightY, idle], ([fy, id]) => Number(fy) + Number(id));

  const x = useTransform(p, (v) => {
    if (v < 0.08) return 0;
    if (v < 0.42) {
      const t = (v - 0.08) / 0.34;
      return Math.sin(t * Math.PI * 2.4) * 85;
    }
    return 0;
  });

  const scale = useTransform(p, [0, 0.08, 0.22, 0.42, 0.5, 1], [1.4, 1.4, 0.82, 0.75, 1.05, 1.05]);

  const rotate = useTransform(p, (v) => {
    if (v < 0.08) return 0;
    if (v < 0.42) {
      const t = (v - 0.08) / 0.34;
      return 25 + t * 35 + Math.sin(t * Math.PI * 2) * 6;
    }
    return 0;
  });

  const armLAngle = useTransform([p, armLHi], ([v, hi]) => {
    const n = Number(v);
    if (n < 0.08) return Number(hi);
    if (inFlight(n)) return 160;
    if (n < 0.6) return 35 + Math.sin(n * 60) * 28;
    return 15;
  });
  const armRAngle = useTransform([p, armRHi], ([v, hi]) => {
    const n = Number(v);
    if (n < 0.08) return Number(hi);
    if (inFlight(n)) return 160;
    return 20;
  });

  const legL = useTransform(p, (v) => (inFlight(v) ? -22 : 6));
  const legR = useTransform(p, (v) => (inFlight(v) ? 18 : -4));

  const showCook = useTransform(p, [0.42, 0.48, 0.58, 0.64], [0, 1, 1, 0]);
  const showTickets = useTransform(p, [0.62, 0.68, 0.78, 0.84], [0, 1, 1, 0]);
  const showSocial = useTransform(p, [0.82, 0.88, 1], [0, 1, 1]);
  const trail = useTransform(p, (v) => (inFlight(v) ? 0.75 : 0));
  const hiOpacity = useTransform(p, [0, 0.06, 0.1], [1, 1, 0]);
  const ticketFan = useTransform(p, (v) => 10 + Math.sin(v * 40) * 8);
  const ticketFanNeg = useTransform(ticketFan, (n) => -n);

  return (
    <motion.div
      style={{ x, y, scale, rotate }}
      className="relative h-[280px] w-[240px] md:h-[340px] md:w-[280px]"
    >
      <motion.div style={{ opacity: trail }} className="pointer-events-none absolute inset-0" aria-hidden>
        <span className="absolute top-0 left-1/2 h-12 w-1 -translate-x-1/2 rounded-full bg-pink/55 blur-[1px]" />
        <span className="absolute top-4 left-[32%] h-16 w-1 rounded-full bg-blue/40 blur-[1px]" />
        <span className="absolute top-3 left-[66%] h-14 w-1 rounded-full bg-orange/45 blur-[1px]" />
      </motion.div>

      <motion.div
        style={{ opacity: hiOpacity }}
        className="absolute -top-1 right-2 z-10 rounded-2xl bg-pink px-3 py-1.5 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(236,64,122,0.5)]"
      >
        Hi!
      </motion.div>

      <svg viewBox="0 0 240 300" className="h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="skinGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFD7B8" />
            <stop offset="70%" stopColor={C.skin} />
            <stop offset="100%" stopColor={C.skinDeep} />
          </radialGradient>
          <linearGradient id="apronGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF9F2" />
            <stop offset="100%" stopColor="#EAD7C0" />
          </linearGradient>
          <filter id="charSoft" x="-30%" y="-20%" width="160%" height="170%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#ec407a" floodOpacity="0.25" />
          </filter>
        </defs>

        <g filter="url(#charSoft)">
          <motion.g
            style={{ rotate: legL }}
            transformTemplate={({ rotate }) => `translate(95 210) rotate(${rotate} 0 0)`}
          >
            <rect x="-10" y="0" width="20" height="48" rx="10" fill="#222" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="50" rx="14" ry="7" fill="#111" stroke={C.stroke} strokeWidth="1.5" />
          </motion.g>
          <motion.g
            style={{ rotate: legR }}
            transformTemplate={({ rotate }) => `translate(145 210) rotate(${rotate} 0 0)`}
          >
            <rect x="-10" y="0" width="20" height="48" rx="10" fill="#222" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="50" rx="14" ry="7" fill="#111" stroke={C.stroke} strokeWidth="1.5" />
          </motion.g>

          <g transform="translate(120 165)">
            <ellipse cx="0" cy="0" rx="48" ry="58" fill={C.shirt} stroke={C.stroke} strokeWidth="2.2" />
            <path
              d="M-30 -8 Q0 22 30 -8 L26 34 Q0 48 -26 34 Z"
              fill="url(#apronGrad)"
              stroke={C.stroke}
              strokeWidth="1.6"
            />
            <circle cx="-12" cy="8" r="3.5" fill={C.green} />
            <circle cx="0" cy="14" r="3.5" fill={C.pink} />
            <circle cx="12" cy="8" r="3.5" fill={C.orange} />
          </g>

          <motion.g
            style={{ rotate: armLAngle }}
            transformTemplate={({ rotate }) => `translate(78 122) rotate(${rotate} 0 0)`}
          >
            <rect x="-8" y="0" width="16" height="54" rx="8" fill="url(#skinGrad)" stroke={C.stroke} strokeWidth="2" />
            <circle cx="0" cy="56" r="11" fill="url(#skinGrad)" stroke={C.stroke} strokeWidth="2" />
          </motion.g>
          <motion.g
            style={{ rotate: armRAngle }}
            transformTemplate={({ rotate }) => `translate(162 122) rotate(${rotate} 0 0)`}
          >
            <rect x="-8" y="0" width="16" height="54" rx="8" fill="url(#skinGrad)" stroke={C.stroke} strokeWidth="2" />
            <circle cx="0" cy="56" r="11" fill="url(#skinGrad)" stroke={C.stroke} strokeWidth="2" />
          </motion.g>

          <g transform="translate(120 78)">
            <ellipse cx="0" cy="-28" rx="28" ry="16" fill={C.hair} />
            <circle cx="0" cy="0" r="40" fill="url(#skinGrad)" stroke={C.stroke} strokeWidth="2.2" />
            <path
              d="M-38 -8 Q-20 -36 0 -38 Q20 -36 38 -8 Q30 -30 0 -32 Q-30 -30 -38 -8 Z"
              fill={C.hair}
            />
            <ellipse cx="-8" cy="-48" rx="5" ry="8" fill={C.green} transform="rotate(-20 -8 -48)" />
            <ellipse cx="8" cy="-48" rx="5" ry="8" fill={C.green} transform="rotate(20 8 -48)" />
            <circle cx="-18" cy="8" r="9" fill={C.pink} opacity="0.45" />
            <circle cx="18" cy="8" r="9" fill={C.pink} opacity="0.45" />
            <ellipse cx="-14" cy="-2" rx="6" ry="8" fill={C.stroke} />
            <ellipse cx="14" cy="-2" rx="6" ry="8" fill={C.stroke} />
            <circle cx="-12" cy="-4" r="2.2" fill={C.white} />
            <circle cx="16" cy="-4" r="2.2" fill={C.white} />
            <path d="M-10 18 Q0 26 10 18" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>

          <motion.g style={{ opacity: showCook }} transform="translate(48 175)">
            <ellipse cx="0" cy="0" rx="24" ry="8" fill="#2a2a2a" stroke={C.stroke} strokeWidth="2" />
            <path d="M24 0 H42" stroke={C.stroke} strokeWidth="3" strokeLinecap="round" />
            <motion.circle style={{ y: steamY }} cx="-4" cy="-12" r="3.5" fill={C.orange} opacity="0.65" />
            <motion.circle style={{ y: steamY }} cx="6" cy="-22" r="3" fill={C.pink} opacity="0.55" />
          </motion.g>

          <motion.g style={{ opacity: showTickets }} transform="translate(120 155)">
            <motion.g style={{ rotate: ticketFanNeg }}>
              <Ticket x={-8} color={C.pink} label="FOLK" />
            </motion.g>
            <Ticket x={0} y={-4} color={C.orange} label="WEEK" />
            <motion.g style={{ rotate: ticketFan }}>
              <Ticket x={8} color={C.blue} label="SUN" />
            </motion.g>
          </motion.g>

          <motion.g style={{ opacity: showSocial }}>
            <g transform="translate(190 100)">
              <rect x="-15" y="-15" width="30" height="30" rx="8" fill={C.pink} />
              <rect x="-8" y="-8" width="16" height="16" rx="4" fill="none" stroke="#fff" strokeWidth="2" />
              <circle cx="7" cy="-7" r="2" fill="#fff" />
            </g>
            <g transform="translate(190 140)">
              <circle cx="0" cy="0" r="15" fill="#fff" />
              <path
                d="M0 -9 C-7 -9 -11 -4 -11 2 C-11 8 0 14 0 14 C0 14 11 8 11 2 C11 -4 7 -9 0 -9 Z"
                fill={C.blue}
              />
              <circle cx="0" cy="1" r="3" fill="#fff" />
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
      <rect x="-18" y="0" width="36" height="48" rx="5" fill={C.cream} stroke={C.stroke} strokeWidth="1.5" />
      <rect x="-12" y="5" width="24" height="6" rx="2" fill={color} />
      <text
        x="0"
        y="24"
        textAnchor="middle"
        fill={C.stroke}
        fontSize="7"
        fontFamily="system-ui,sans-serif"
        fontWeight="800"
      >
        {label}
      </text>
    </g>
  );
}
