"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

type Props = {
  progress: MotionValue<number>;
};

const C = {
  ink: "#101010",
  stroke: "#ffffff",
  cream: "#F4EEE4",
  green: "#7CB342",
  pink: "#EC407A",
  blue: "#42A5F5",
  orange: "#FFA726",
  shade: "#1c1c1c",
};

/** Scroll-scrubbed Tribeca guide — hops between story beats */
export function CafeGuide({ progress }: Props) {
  const x = useTransform(
    progress,
    [0, 0.22, 0.28, 0.48, 0.54, 0.72, 0.78, 1],
    [0, 0, 36, 36, -28, -28, 18, 18],
  );
  const y = useTransform(
    progress,
    [0, 0.22, 0.25, 0.28, 0.48, 0.51, 0.54, 0.72, 0.75, 0.78, 1],
    [0, 0, -42, 0, 0, -42, 0, 0, -42, 0, 0],
  );
  const scale = useTransform(
    progress,
    [0, 0.24, 0.26, 0.5, 0.52, 0.74, 0.76, 1],
    [1, 1, 1.06, 1, 1.06, 1, 1.06, 1],
  );
  const rotate = useTransform(
    progress,
    [0, 0.24, 0.28, 0.5, 0.54, 0.74, 0.78, 1],
    [0, 0, -6, 0, 8, 0, -4, 0],
  );

  const wave = useTransform(progress, (p) => {
    if (p > 0.2) return -8;
    return Math.sin(p * 80) * 26 - 10;
  });
  const cookArm = useTransform(progress, (p) => {
    if (p < 0.26 || p > 0.5) return -6;
    return Math.sin(p * 90) * 22;
  });
  const legL = useTransform(progress, (p) => {
    if ([0.22, 0.28, 0.48, 0.54, 0.72, 0.78].some((b) => Math.abs(p - b) < 0.04)) return -18;
    if (p > 0.2 && p < 0.78) return Math.sin(p * 55) * 16;
    return 4;
  });
  const legR = useTransform(progress, (p) => {
    if ([0.22, 0.28, 0.48, 0.54, 0.72, 0.78].some((b) => Math.abs(p - b) < 0.04)) return 18;
    if (p > 0.2 && p < 0.78) return Math.sin(p * 55 + Math.PI) * 16;
    return -4;
  });

  const showCook = useTransform(progress, [0.24, 0.3, 0.48, 0.52], [0, 1, 1, 0]);
  const showTickets = useTransform(progress, [0.5, 0.56, 0.72, 0.76], [0, 1, 1, 0]);
  const showSocial = useTransform(progress, [0.74, 0.8, 1], [0, 1, 1]);
  const showWaveHand = useTransform(progress, [0, 0.18, 0.24], [1, 1, 0]);
  const showHoldHand = useTransform(showWaveHand, (v) => 1 - v);
  const steamY = useTransform(progress, (p) => -12 - Math.sin(p * 70) * 10);
  const ticketFan = useTransform(progress, (p) => 12 + Math.sin(p * 40) * 6);
  const ticketFanNeg = useTransform(ticketFan, (v) => -v);

  return (
    <motion.div
      style={{ x, y, scale, rotate }}
      className="relative mx-auto h-[240px] w-[240px] md:h-[280px] md:w-[280px]"
    >
      <svg viewBox="0 0 280 300" className="h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="guideBody" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#2a2a2a" />
            <stop offset="55%" stopColor={C.ink} />
            <stop offset="100%" stopColor="#050505" />
          </radialGradient>
          <radialGradient id="guideCheek" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.pink} stopOpacity="0.7" />
            <stop offset="100%" stopColor={C.pink} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="guideApron" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff8ef" />
            <stop offset="100%" stopColor="#e8dccb" />
          </linearGradient>
          <filter id="guideSoft" x="-30%" y="-20%" width="160%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#ec407a" floodOpacity="0.22" />
          </filter>
        </defs>

        <ellipse cx="140" cy="278" rx="68" ry="11" fill="rgba(236,64,122,0.16)" />

        <g filter="url(#guideSoft)">
          <motion.g style={{ rotate: legL }} transform="translate(118 212)">
            <rect x="-9" y="0" width="18" height="46" rx="9" fill={C.shade} stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="48" rx="14" ry="7" fill={C.cream} stroke={C.stroke} strokeWidth="2" />
          </motion.g>
          <motion.g style={{ rotate: legR }} transform="translate(162 212)">
            <rect x="-9" y="0" width="18" height="46" rx="9" fill={C.shade} stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="48" rx="14" ry="7" fill={C.cream} stroke={C.stroke} strokeWidth="2" />
          </motion.g>

          <g transform="translate(140 168)">
            <ellipse cx="0" cy="8" rx="54" ry="62" fill="url(#guideBody)" stroke={C.stroke} strokeWidth="2.5" />
            <path
              d="M-34 -6 Q0 26 34 -6 L30 36 Q0 50 -30 36 Z"
              fill="url(#guideApron)"
              stroke={C.stroke}
              strokeWidth="1.8"
            />
            <circle cx="-14" cy="10" r="4.5" fill={C.green} />
            <circle cx="0" cy="16" r="4.5" fill={C.pink} />
            <circle cx="14" cy="10" r="4.5" fill={C.orange} />
          </g>

          <motion.g style={{ rotate: cookArm }} transform="translate(88 148)">
            <rect x="-8" y="0" width="16" height="58" rx="8" fill="url(#guideBody)" stroke={C.stroke} strokeWidth="2" />
            <circle cx="0" cy="60" r="10" fill={C.cream} stroke={C.stroke} strokeWidth="2" />
          </motion.g>

          <motion.g style={{ rotate: wave }} transform="translate(192 146)">
            <motion.g style={{ opacity: showWaveHand }}>
              <rect x="-8" y="0" width="16" height="58" rx="8" fill="url(#guideBody)" stroke={C.stroke} strokeWidth="2" />
              <circle cx="0" cy="60" r="10" fill={C.cream} stroke={C.stroke} strokeWidth="2" />
            </motion.g>
            <motion.g style={{ opacity: showHoldHand }}>
              <rect x="-8" y="0" width="16" height="50" rx="8" fill="url(#guideBody)" stroke={C.stroke} strokeWidth="2" />
              <circle cx="0" cy="52" r="10" fill={C.cream} stroke={C.stroke} strokeWidth="2" />
            </motion.g>
          </motion.g>

          <g transform="translate(140 88)">
            <circle cx="0" cy="0" r="48" fill="url(#guideBody)" stroke={C.stroke} strokeWidth="2.5" />
            <path d="M-24 -40 Q-40 -68 -14 -58" fill="none" stroke={C.stroke} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M24 -40 Q40 -68 14 -58" fill="none" stroke={C.stroke} strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="-18" cy="-54" rx="7" ry="11" fill={C.green} transform="rotate(-28 -18 -54)" />
            <ellipse cx="18" cy="-54" rx="7" ry="11" fill={C.green} transform="rotate(28 18 -54)" />
            <circle cx="-24" cy="10" r="11" fill="url(#guideCheek)" />
            <circle cx="24" cy="10" r="11" fill="url(#guideCheek)" />
            <ellipse cx="-16" cy="-4" rx="7.5" ry="9" fill={C.stroke} />
            <ellipse cx="16" cy="-4" rx="7.5" ry="9" fill={C.stroke} />
            <circle cx="-14" cy="-6" r="2.4" fill={C.ink} />
            <circle cx="18" cy="-6" r="2.4" fill={C.ink} />
            <path d="M-14 18 Q0 30 14 18" fill="none" stroke={C.stroke} strokeWidth="2.6" strokeLinecap="round" />
          </g>

          <motion.g style={{ opacity: showCook }} transform="translate(72 200)">
            <ellipse cx="0" cy="0" rx="28" ry="9" fill="#222" stroke={C.stroke} strokeWidth="2" />
            <path d="M28 0 H48" stroke={C.stroke} strokeWidth="3.5" strokeLinecap="round" />
            <motion.circle style={{ y: steamY }} cx="-6" cy="-16" r="4" fill={C.orange} opacity="0.55" />
            <motion.circle style={{ y: steamY }} cx="6" cy="-28" r="3.5" fill={C.pink} opacity="0.5" />
            <motion.circle style={{ y: steamY }} cx="0" cy="-38" r="3" fill={C.blue} opacity="0.45" />
          </motion.g>

          <motion.g style={{ opacity: showTickets }} transform="translate(140 175)">
            <motion.g style={{ rotate: ticketFanNeg }}>
              <Ticket color={C.pink} label="FOLK" x={-8} />
            </motion.g>
            <Ticket color={C.orange} label="WEEK" x={0} y={-4} />
            <motion.g style={{ rotate: ticketFan }}>
              <Ticket color={C.blue} label="SUN" x={8} />
            </motion.g>
          </motion.g>

          <motion.g style={{ opacity: showSocial }}>
            <g transform="translate(214 120)">
              <rect x="-18" y="-18" width="36" height="36" rx="10" fill={C.pink} />
              <rect x="-9" y="-9" width="18" height="18" rx="5" fill="none" stroke="#fff" strokeWidth="2.5" />
              <circle cx="8" cy="-8" r="2.4" fill="#fff" />
            </g>
            <g transform="translate(214 168)">
              <circle cx="0" cy="0" r="18" fill="#fff" />
              <path
                d="M0 -11 C-8 -11 -13 -5 -13 2 C-13 10 0 18 0 18 C0 18 13 10 13 2 C13 -5 8 -11 0 -11 Z"
                fill={C.blue}
              />
              <circle cx="0" cy="1" r="4" fill="#fff" />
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
      <rect x="-22" y="0" width="44" height="58" rx="7" fill={C.cream} stroke={C.stroke} strokeWidth="1.8" />
      <rect x="-16" y="6" width="32" height="8" rx="2" fill={color} />
      <text
        x="0"
        y="28"
        textAnchor="middle"
        fill={C.ink}
        fontSize="8"
        fontFamily="system-ui,sans-serif"
        fontWeight="800"
      >
        {label}
      </text>
      <path d="M-16 44 H16" stroke={C.ink} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.3" />
    </g>
  );
}
