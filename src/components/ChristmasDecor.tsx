import type { CSSProperties } from "react";

const BULBS = ["#ff4d5a", "#ffd76a", "#4ade80", "#7dd3fc"];
/** x-centres / y-tops of the three bulbs hanging on each 96px wire swag. */
const SLOTS = [
  { left: 20, top: 9 },
  { left: 44, top: 12 },
  { left: 68, top: 9 },
] as const;

/** Twinkling string lights along the very top of every page. */
export function ChristmasGarland() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-9 overflow-hidden"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <div key={i} className="xmas-garland-tile relative h-9 w-24 shrink-0">
          {SLOTS.map((slot, j) => {
            const idx = i * 3 + j;
            const color = BULBS[idx % BULBS.length];
            return (
              <span
                key={j}
                className="xmas-bulb"
                style={
                  {
                    left: slot.left,
                    top: slot.top,
                    "--c": color,
                    animationDelay: `${(idx % 7) * 0.28}s`,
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
  "Merry Christmas",
  "Happy Holidays",
  "Warm cups & good company",
  "From all of us at Tribeca Cafe",
];

/** Candy-cane trimmed festive marquee that sits under the home hero. */
export function ChristmasRibbon() {
  const row = [...PHRASES, ...PHRASES];
  return (
    <div className="relative overflow-hidden bg-[#a8151f] text-white" role="presentation">
      <div className="xmas-candy" aria-hidden />
      <div className="xmas-marquee flex w-max items-center gap-8 py-2.5 pr-8">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
            {row.map((text, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-8">
                <span className="text-[11px] font-extrabold tracking-[0.22em] whitespace-nowrap uppercase">
                  {text}
                </span>
                <span className="text-[#ffd76a]" aria-hidden>
                  ❄
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="xmas-candy" aria-hidden />
    </div>
  );
}

/** Little Santa hat that perches on the nav logo. */
export function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
    >
      <path d="M6 30C8 10 22 2 36 6c-2 6 2 14 6 24Z" fill="#e23744" />
      <path d="M6 30C8 18 14 10 24 6c-8 6-11 14-12 24Z" fill="#b5172a" opacity=".55" />
      <rect x="2" y="28" width="44" height="9" rx="4.5" fill="#fff" />
      <circle cx="38" cy="6" r="5" fill="#fff" />
    </svg>
  );
}
