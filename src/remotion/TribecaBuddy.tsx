"use client";

import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type BuddyMood = "welcome" | "cooking" | "social" | "tickets";

type Props = {
  mood: BuddyMood;
};

const colors = {
  body: "#141414",
  stroke: "#ffffff",
  green: "#7CB342",
  pink: "#EC407A",
  blue: "#42A5F5",
  orange: "#FFA726",
  cream: "#F5F0E8",
};

function breath(frame: number, fps: number, amp = 1) {
  return Math.sin((frame / fps) * Math.PI * 2) * amp;
}

export function TribecaBuddy({ mood }: Props) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const bounce = interpolate(
    Math.sin(t * Math.PI * 2),
    [-1, 1],
    [-6, 6],
    { easing: Easing.inOut(Easing.sin) },
  );
  const squash = interpolate(Math.sin(t * Math.PI * 2 + 0.4), [-1, 1], [0.97, 1.03]);
  const blink =
    frame % Math.round(fps * 2.8) < 3
      ? interpolate(frame % Math.round(fps * 2.8), [0, 1.5, 3], [1, 0.12, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const wave =
    mood === "welcome"
      ? interpolate(Math.sin(t * Math.PI * 3.2), [-1, 1], [-28, 22])
      : 0;
  const armCook =
    mood === "cooking"
      ? interpolate(Math.sin(t * Math.PI * 4), [-1, 1], [-18, 24])
      : 0;
  const steam = mood === "cooking" ? (Math.sin(t * Math.PI * 2.4) + 1) / 2 : 0;
  const present =
    mood === "social"
      ? interpolate(
          frame,
          [0, fps * 0.4, durationInFrames - fps * 0.2],
          [24, 0, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
        )
      : 0;
  const socialBob = mood === "social" ? breath(frame, fps, 4) : 0;
  const ticketLift =
    mood === "tickets"
      ? interpolate(Math.sin(t * Math.PI * 2.2), [-1, 1], [-8, 10])
      : 0;
  const ticketFan =
    mood === "tickets"
      ? interpolate(Math.sin(t * Math.PI * 1.6), [-1, 1], [10, 22])
      : 16;
  const ticketGlow =
    mood === "tickets" ? (Math.sin(t * Math.PI * 3) + 1) / 2 : 0;

  const leftArmAngle =
    mood === "welcome"
      ? -12 + breath(frame, fps, 4)
      : mood === "cooking"
        ? armCook
        : mood === "tickets"
          ? -35 + ticketLift * 0.35
          : -8 + socialBob;
  const rightArmAngle =
    mood === "welcome"
      ? wave
      : mood === "cooking"
        ? -armCook * 0.35
        : mood === "tickets"
          ? 28 - ticketLift * 0.25
          : 10 + socialBob * 0.5;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        background: "transparent",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 360 360"
        style={{
          overflow: "visible",
          transform: `translateY(${bounce}px) scale(${squash}, ${2 - squash})`,
        }}
      >
        {/* soft ground shadow */}
        <ellipse cx="180" cy="318" rx="78" ry="12" fill="rgba(236,64,122,0.18)" />

        {/* body */}
        <g transform="translate(180 210)">
          <ellipse cx="0" cy="0" rx="62" ry="72" fill={colors.body} stroke={colors.stroke} strokeWidth="3" />
          {/* apron / sash */}
          <path
            d="M-38 -10 Q0 28 38 -10 L34 40 Q0 56 -34 40 Z"
            fill={mood === "cooking" ? colors.cream : "rgba(255,255,255,0.06)"}
            stroke={colors.stroke}
            strokeWidth="2"
            opacity={mood === "cooking" ? 1 : 0.9}
          />
          {/* brand dots */}
          <circle cx="-18" cy="8" r="5" fill={colors.green} />
          <circle cx="0" cy="14" r="5" fill={colors.pink} />
          <circle cx="18" cy="8" r="5" fill={colors.orange} />
        </g>

        {/* left arm */}
        <g transform={`translate(118 190) rotate(${leftArmAngle})`}>
          <rect
            x="-10"
            y="0"
            width="20"
            height={mood === "tickets" ? 58 : 70}
            rx="10"
            fill={colors.body}
            stroke={colors.stroke}
            strokeWidth="2.5"
          />
          <circle
            cx="0"
            cy={mood === "tickets" ? 62 : 74}
            r="12"
            fill={colors.cream}
            stroke={colors.stroke}
            strokeWidth="2"
          />
        </g>

        {/* right arm */}
        <g transform={`translate(242 188) rotate(${rightArmAngle})`}>
          <rect
            x="-10"
            y="0"
            width="20"
            height={mood === "social" || mood === "tickets" ? 58 : 70}
            rx="10"
            fill={colors.body}
            stroke={colors.stroke}
            strokeWidth="2.5"
          />
          <circle
            cx="0"
            cy={mood === "social" || mood === "tickets" ? 62 : 74}
            r="12"
            fill={colors.cream}
            stroke={colors.stroke}
            strokeWidth="2"
          />
        </g>

        {/* head */}
        <g transform={`translate(180 ${128 + breath(frame, fps, 2)})`}>
          <circle cx="0" cy="0" r="58" fill={colors.body} stroke={colors.stroke} strokeWidth="3" />
          {/* antler-ish leaves */}
          <path d="M-28 -48 Q-42 -78 -18 -70" fill="none" stroke={colors.stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M28 -48 Q42 -78 18 -70" fill="none" stroke={colors.stroke} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-22" cy="-62" rx="7" ry="10" fill={colors.green} transform="rotate(-25 -22 -62)" />
          <ellipse cx="22" cy="-62" rx="7" ry="10" fill={colors.green} transform="rotate(25 22 -62)" />
          {/* cheeks */}
          <circle cx="-28" cy="12" r="8" fill={colors.pink} opacity="0.45" />
          <circle cx="28" cy="12" r="8" fill={colors.pink} opacity="0.45" />
          {/* eyes */}
          <g transform={`scale(1 ${blink})`}>
            <ellipse cx="-18" cy="-2" rx="8" ry="10" fill={colors.stroke} />
            <ellipse cx="18" cy="-2" rx="8" ry="10" fill={colors.stroke} />
            <circle cx="-16" cy="-4" r="2.5" fill={colors.body} />
            <circle cx="20" cy="-4" r="2.5" fill={colors.body} />
          </g>
          {/* smile */}
          <path
            d={
              mood === "cooking"
                ? "M-14 22 Q0 30 14 22"
                : mood === "social" || mood === "tickets"
                  ? "M-16 20 Q0 34 16 20"
                  : "M-18 18 Q0 32 18 18"
            }
            fill="none"
            stroke={colors.stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* cooking prop */}
        {mood === "cooking" ? (
          <g transform={`translate(95 ${230 + armCook * 0.15})`}>
            <ellipse cx="0" cy="0" rx="34" ry="10" fill="#2a2a2a" stroke={colors.stroke} strokeWidth="2" />
            <path d="M34 0 H58" stroke={colors.stroke} strokeWidth="4" strokeLinecap="round" />
            <circle cx="-8" cy={-18 - steam * 14} r="5" fill={colors.orange} opacity={0.35 + steam * 0.4} />
            <circle cx="6" cy={-28 - steam * 18} r="4" fill={colors.pink} opacity={0.3 + steam * 0.45} />
            <circle cx="-2" cy={-40 - steam * 10} r="3.5" fill={colors.blue} opacity={0.25 + steam * 0.5} />
          </g>
        ) : null}

        {/* social props: floating IG + Maps badges */}
        {mood === "social" ? (
          <g transform={`translate(0 ${present})`}>
            <g transform={`translate(268 ${168 + socialBob})`}>
              <rect x="-22" y="-22" width="44" height="44" rx="12" fill={colors.pink} />
              <rect x="-12" y="-12" width="24" height="24" rx="7" fill="none" stroke="white" strokeWidth="3" />
              <circle cx="10" cy="-10" r="3" fill="white" />
            </g>
            <g transform={`translate(268 ${230 - socialBob})`}>
              <circle cx="0" cy="0" r="22" fill="white" />
              <path d="M0 -14 C-10 -14 -16 -6 -16 2 C-16 12 0 22 0 22 C0 22 16 12 16 2 C16 -6 10 -14 0 -14 Z" fill={colors.blue} />
              <circle cx="0" cy="0" r="5" fill="white" />
            </g>
          </g>
        ) : null}

        {/* tickets fan in hands */}
        {mood === "tickets" ? (
          <g transform={`translate(180 ${205 + ticketLift})`}>
            <ellipse
              cx="0"
              cy="48"
              rx={42 + ticketGlow * 8}
              ry="10"
              fill={`rgba(124,179,66,${0.12 + ticketGlow * 0.2})`}
            />
            {[
              { rot: -ticketFan, fill: colors.pink, label: "FOLK" },
              { rot: 0, fill: colors.orange, label: "WEEK" },
              { rot: ticketFan, fill: colors.blue, label: "SUN" },
            ].map((ticket) => (
              <g key={ticket.label} transform={`rotate(${ticket.rot}) translate(0 8)`}>
                <rect
                  x="-28"
                  y="-6"
                  width="56"
                  height="72"
                  rx="8"
                  fill={colors.cream}
                  stroke={colors.stroke}
                  strokeWidth="2"
                />
                <rect x="-22" y="0" width="44" height="10" rx="3" fill={ticket.fill} />
                <text
                  x="0"
                  y="28"
                  textAnchor="middle"
                  fill={colors.body}
                  fontSize="9"
                  fontFamily="system-ui, sans-serif"
                  fontWeight="800"
                >
                  {ticket.label}
                </text>
                <circle cx="-14" cy="46" r="3" fill={ticket.fill} />
                <circle cx="0" cy="46" r="3" fill={colors.green} />
                <circle cx="14" cy="46" r="3" fill={colors.pink} />
                {/* stub perforations */}
                <path
                  d="M-22 56 H22"
                  stroke={colors.body}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.35"
                />
              </g>
            ))}
            {/* spark pops */}
            <circle
              cx={-55 + Math.sin(t * 3) * 4}
              cy={-10}
              r="3.5"
              fill={colors.green}
              opacity={0.5 + ticketGlow * 0.4}
            />
            <circle
              cx={58 + Math.cos(t * 2.6) * 5}
              cy={6}
              r="3"
              fill={colors.pink}
              opacity={0.45 + ticketGlow * 0.4}
            />
          </g>
        ) : null}

        {/* welcome sparkles */}
        {mood === "welcome" ? (
          <g opacity={0.85}>
            <circle
              cx={70 + Math.sin(t * 2) * 6}
              cy={90 + Math.cos(t * 2.2) * 8}
              r="4"
              fill={colors.orange}
            />
            <circle
              cx={290 + Math.cos(t * 2.4) * 8}
              cy={110 + Math.sin(t * 1.8) * 6}
              r="3.5"
              fill={colors.blue}
            />
            <circle
              cx={300 + Math.sin(t * 1.6) * 5}
              cy={200}
              r="3"
              fill={colors.green}
            />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
}
