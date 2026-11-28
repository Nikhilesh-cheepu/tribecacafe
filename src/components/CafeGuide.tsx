"use client";

import { motion, useSpring, useTransform, type MotionValue } from "framer-motion";

type Props = {
  progress: MotionValue<number>;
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

/**
 * Cute cafe fawn — hops out & lands back in the same spot each beat.
 * Progress is spring-smoothed so finger scroll feels keyed.
 */
export function CafeGuide({ progress }: Props) {
  const p = useSpring(progress, { stiffness: 90, damping: 22, mass: 0.55 });

  // Leave center → arc → return to SAME place (0) every beat
  const x = useTransform(
    p,
    [0, 0.16, 0.2, 0.24, 0.28, 0.44, 0.48, 0.52, 0.56, 0.7, 0.74, 0.78, 0.82, 1],
    [0, 0, 78, 0, 0, 0, -78, 0, 0, 0, 64, 0, 0, 0],
  );
  const y = useTransform(
    p,
    [0, 0.16, 0.2, 0.24, 0.28, 0.44, 0.48, 0.52, 0.56, 0.7, 0.74, 0.78, 0.82, 1],
    [0, 0, -96, 0, 0, 0, -96, 0, 0, 0, -96, 0, 0, 0],
  );
  const scale = useTransform(
    p,
    [0, 0.16, 0.2, 0.24, 0.28, 0.44, 0.48, 0.52, 0.56, 0.7, 0.74, 0.78, 0.82, 1],
    [1, 1, 0.68, 1, 1, 1, 0.68, 1, 1, 1, 0.68, 1, 1, 1],
  );
  const rotate = useTransform(
    p,
    [0, 0.16, 0.2, 0.24, 0.28, 0.44, 0.48, 0.52, 0.56, 0.7, 0.74, 0.78, 0.82, 1],
    [0, 0, 18, 0, 0, 0, -18, 0, 0, 0, 14, 0, 0, 0],
  );

  const idle = useTransform(p, (v) => Math.sin(v * Math.PI * 14) * 5);
  const bodyY = useTransform([y, idle], ([yy, ii]) => Number(yy) + Number(ii));

  const waveR = useTransform(p, (v) => {
    if (v < 0.16) return -20 + Math.sin(v * 90) * 32;
    if (v > 0.28 && v < 0.44) return 12 + Math.sin(v * 70) * 10;
    if (v > 0.56 && v < 0.7) return 8;
    return 14;
  });
  const waveL = useTransform(p, (v) => {
    if (v < 0.16) return 18 + Math.sin(v * 90 + 1) * 18;
    if (v > 0.28 && v < 0.44) return -35 + Math.sin(v * 85) * 28;
    if (v > 0.56 && v < 0.7) return -12;
    return -16 + Math.sin(v * 40) * 8;
  });
  // Extra “hands” / front paws for cute flail during hops
  const pawFL = useTransform(p, (v) => {
    const hopping = nearHop(v);
    return hopping ? -40 : -8 + Math.sin(v * 50) * 6;
  });
  const pawFR = useTransform(p, (v) => {
    const hopping = nearHop(v);
    return hopping ? 40 : 10 + Math.sin(v * 50 + 1) * 6;
  });

  const earL = useTransform(p, (v) => -12 + Math.sin(v * 35) * 8);
  const earR = useTransform(p, (v) => 12 + Math.sin(v * 35 + 0.8) * 8);
  const tail = useTransform(p, (v) => Math.sin(v * 55) * 18);

  const showCook = useTransform(p, [0.26, 0.3, 0.44, 0.48], [0, 1, 1, 0]);
  const showTickets = useTransform(p, [0.54, 0.58, 0.7, 0.74], [0, 1, 1, 0]);
  const showSocial = useTransform(p, [0.8, 0.86, 1], [0, 1, 1]);
  const steamY = useTransform(p, (v) => -10 - Math.sin(v * 60) * 12);
  const ticketFan = useTransform(p, (v) => 14 + Math.sin(v * 45) * 8);
  const ticketFanNeg = useTransform(ticketFan, (v) => -v);
  const shadowScale = useTransform(scale, (s) => 1.15 - (1 - s) * 0.6);
  const shadowOpacity = useTransform(y, (yy) => 0.28 - Math.min(Math.abs(Number(yy)), 96) / 400);

  return (
    <motion.div
      style={{ x, y: bodyY, scale, rotate }}
      className="relative mx-auto h-[250px] w-[250px] md:h-[290px] md:w-[290px]"
    >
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
            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#ec407a" floodOpacity="0.2" />
          </filter>
        </defs>

        <motion.ellipse
          cx="150"
          cy="292"
          rx="70"
          ry="12"
          fill="rgba(0,0,0,0.35)"
          style={{ scaleX: shadowScale, opacity: shadowOpacity }}
        />

        <g filter="url(#fawnGlow)">
          {/* back / hop paws */}
          <motion.g style={{ rotate: pawFL }} transform="translate(108 218)">
            <ellipse cx="0" cy="18" rx="11" ry="22" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="38" rx="13" ry="8" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="0" cy="40" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
          </motion.g>
          <motion.g style={{ rotate: pawFR }} transform="translate(192 218)">
            <ellipse cx="0" cy="18" rx="11" ry="22" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="38" rx="13" ry="8" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="0" cy="40" r="2.2" fill={C.pink} opacity="0.7" />
            <circle cx="5" cy="38" r="2.2" fill={C.pink} opacity="0.7" />
          </motion.g>

          {/* tail */}
          <motion.g style={{ rotate: tail }} transform="translate(150 210)">
            <ellipse cx="48" cy="10" rx="16" ry="10" fill={C.white} stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="52" cy="8" rx="7" ry="5" fill={C.pink} opacity="0.35" />
          </motion.g>

          {/* body */}
          <g transform="translate(150 185)">
            <ellipse cx="0" cy="0" rx="58" ry="66" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2.4" />
            <ellipse cx="0" cy="10" rx="38" ry="42" fill="url(#fawnBelly)" />
            {/* brand freckles */}
            <circle cx="-16" cy="6" r="4" fill={C.green} />
            <circle cx="0" cy="14" r="4" fill={C.pink} />
            <circle cx="16" cy="6" r="4" fill={C.orange} />
          </g>

          {/* front paws / hands — more expressive */}
          <motion.g style={{ rotate: waveL }} transform="translate(92 160)">
            <ellipse cx="0" cy="24" rx="12" ry="26" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="48" rx="14" ry="10" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="48" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="0" cy="50" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="5" cy="48" r="2.4" fill={C.pink} opacity="0.75" />
          </motion.g>
          <motion.g style={{ rotate: waveR }} transform="translate(208 158)">
            <ellipse cx="0" cy="24" rx="12" ry="26" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
            <ellipse cx="0" cy="48" rx="14" ry="10" fill={C.belly} stroke={C.stroke} strokeWidth="1.6" />
            <circle cx="-5" cy="48" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="0" cy="50" r="2.4" fill={C.pink} opacity="0.75" />
            <circle cx="5" cy="48" r="2.4" fill={C.pink} opacity="0.75" />
          </motion.g>

          {/* head */}
          <g transform="translate(150 95)">
            <motion.g style={{ rotate: earL }} transform="translate(-28 -28)">
              <ellipse cx="0" cy="-18" rx="16" ry="28" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
              <ellipse cx="0" cy="-16" rx="8" ry="16" fill={C.pink} opacity="0.55" />
            </motion.g>
            <motion.g style={{ rotate: earR }} transform="translate(28 -28)">
              <ellipse cx="0" cy="-18" rx="16" ry="28" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2" />
              <ellipse cx="0" cy="-16" rx="8" ry="16" fill={C.pink} opacity="0.55" />
            </motion.g>
            {/* tiny leaf antlers */}
            <path d="M-22 -42 Q-36 -70 -10 -60" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M22 -42 Q36 -70 10 -60" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="-16" cy="-58" rx="6" ry="9" fill={C.green} transform="rotate(-30 -16 -58)" />
            <ellipse cx="16" cy="-58" rx="6" ry="9" fill={C.green} transform="rotate(30 16 -58)" />

            <circle cx="0" cy="0" r="46" fill="url(#fawnFur)" stroke={C.stroke} strokeWidth="2.4" />
            <ellipse cx="0" cy="10" rx="28" ry="22" fill="url(#fawnBelly)" opacity="0.85" />
            <circle cx="-22" cy="8" r="12" fill="url(#fawnCheek)" />
            <circle cx="22" cy="8" r="12" fill="url(#fawnCheek)" />
            {/* eyes */}
            <ellipse cx="-15" cy="-4" rx="8" ry="10" fill={C.stroke} />
            <ellipse cx="15" cy="-4" rx="8" ry="10" fill={C.stroke} />
            <circle cx="-13" cy="-7" r="3" fill={C.white} />
            <circle cx="17" cy="-7" r="3" fill={C.white} />
            {/* snout */}
            <ellipse cx="0" cy="16" rx="14" ry="11" fill={C.cream} stroke={C.stroke} strokeWidth="1.6" />
            <ellipse cx="0" cy="14" rx="6" ry="4.5" fill={C.nose} />
            <path d="M0 18 V24" stroke={C.stroke} strokeWidth="1.6" />
            <path d="M-8 26 Q0 32 8 26" fill="none" stroke={C.stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* cooking */}
          <motion.g style={{ opacity: showCook }} transform="translate(70 205)">
            <ellipse cx="0" cy="0" rx="26" ry="8" fill="#2a2a2a" stroke={C.stroke} strokeWidth="2" />
            <path d="M26 0 H46" stroke={C.stroke} strokeWidth="3.2" strokeLinecap="round" />
            <motion.circle style={{ y: steamY }} cx="-6" cy="-14" r="4" fill={C.orange} opacity="0.6" />
            <motion.circle style={{ y: steamY }} cx="6" cy="-26" r="3.5" fill={C.pink} opacity="0.55" />
            <motion.circle style={{ y: steamY }} cx="0" cy="-36" r="3" fill={C.blue} opacity="0.5" />
          </motion.g>

          {/* tickets */}
          <motion.g style={{ opacity: showTickets }} transform="translate(150 168)">
            <motion.g style={{ rotate: ticketFanNeg }}>
              <Ticket color={C.pink} label="FOLK" x={-10} />
            </motion.g>
            <Ticket color={C.orange} label="WEEK" x={0} y={-6} />
            <motion.g style={{ rotate: ticketFan }}>
              <Ticket color={C.blue} label="SUN" x={10} />
            </motion.g>
          </motion.g>

          {/* social */}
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

function nearHop(v: number) {
  return [0.2, 0.48, 0.74].some((b) => Math.abs(v - b) < 0.05);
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
