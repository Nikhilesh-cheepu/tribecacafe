import type { CSSProperties } from "react";

const BULBS = ["#ffe7a3", "#f5c542", "#ff4d8d", "#7ee0ff", "#ffffff"];
/** x-centres / y-tops of the three bulbs hanging on each 96px wire swag. */
const SLOTS = [
  { left: 18, top: 16 },
  { left: 42, top: 22 },
  { left: 66, top: 16 },
] as const;

/** Twinkling party lights along the very top of every page. */
export function NewYearLights() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-14 overflow-hidden"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <div key={i} className="nye-garland-tile relative h-14 w-24 shrink-0">
          {SLOTS.map((slot, j) => {
            const idx = i * 3 + j;
            const color = BULBS[idx % BULBS.length];
            return (
              <span
                key={j}
                className="nye-bulb"
                style={
                  {
                    left: slot.left,
                    top: slot.top,
                    "--c": color,
                    animationDelay: `${(idx % 7) * 0.22}s`,
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const PHRASES = [
  "Happy New Year",
  "Welcome 2027",
  "Lights, music & midnight",
  "From all of us at Tribeca Cafe",
];

/** Gold-trimmed New Year marquee that sits under the home hero. */
export function NewYearRibbon() {
  const row = [...PHRASES, ...PHRASES];
  return (
    <div className="relative overflow-hidden bg-[#120b1c] text-white" role="presentation">
      <div className="nye-trim" aria-hidden />
      <div className="nye-marquee flex w-max items-center gap-8 py-2.5 pr-8">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
            {row.map((text, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-8">
                <span className="text-[11px] font-extrabold tracking-[0.22em] whitespace-nowrap uppercase">
                  {text}
                </span>
                <span className="text-[#f5c542]" aria-hidden>
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="nye-trim" aria-hidden />
    </div>
  );
}
