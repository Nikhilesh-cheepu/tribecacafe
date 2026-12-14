import Image from "next/image";
import { brand } from "@/lib/brand";
import {
  LOYALTY_REWARDS,
  LOYALTY_STAMP_COUNT,
  isLoyaltyRewardVisit,
  loyaltyRewardForVisit,
} from "@/lib/loyalty";

type Props = {
  qrDataUrl: string;
  /** Compact for print sheets */
  compact?: boolean;
  className?: string;
};

/** One-sided print loyalty face — logos, 12 stamps, every-3rd gifts, website QR. */
export function LoyaltyCard({ qrDataUrl, compact = false, className = "" }: Props) {
  const stamps = Array.from({ length: LOYALTY_STAMP_COUNT }, (_, i) => i + 1);

  return (
    <article
      className={`loyalty-card relative flex flex-col overflow-hidden rounded-[1.35rem] border border-white/15 bg-[#0a0a0a] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${
        compact ? "p-3" : "p-4 md:p-5"
      } ${className}`}
      style={{
        aspectRatio: "90 / 130",
        backgroundImage:
          "radial-gradient(ellipse at 20% 0%, rgba(255,167,38,0.28), transparent 45%), radial-gradient(ellipse at 90% 30%, rgba(236,64,122,0.22), transparent 42%), radial-gradient(ellipse at 50% 100%, rgba(124,179,66,0.18), transparent 50%)",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Image
            src={brand.logoMarkWhite}
            alt=""
            width={36}
            height={56}
            className={compact ? "h-8 w-auto" : "h-10 w-auto"}
          />
          <div>
            <p
              className={`font-extrabold tracking-[0.2em] uppercase text-cinema-yellow ${
                compact ? "text-[8px]" : "text-[9px]"
              }`}
            >
              Loyalty
            </p>
            <p
              className={`font-display leading-none tracking-tight ${
                compact ? "text-lg" : "text-xl md:text-2xl"
              }`}
            >
              Tribeca
            </p>
          </div>
        </div>
        <Image
          src={brand.logoWhite}
          alt=""
          width={28}
          height={40}
          className={`opacity-90 ${compact ? "h-7 w-auto" : "h-9 w-auto"}`}
        />
      </div>

      <p
        className={`mt-2 font-semibold text-white/65 ${
          compact ? "text-[9px] leading-snug" : "text-[11px] leading-snug"
        }`}
      >
        12 visits · gift every 3rd · staff stamps in person
      </p>

      <div className="mt-3 grid grid-cols-4 gap-1.5 md:gap-2">
        {stamps.map((n) => {
          const reward = isLoyaltyRewardVisit(n);
          const gift = loyaltyRewardForVisit(n);
          return (
            <div
              key={n}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-full border ${
                reward
                  ? "border-cinema-yellow/80 bg-cinema-yellow/15"
                  : "border-white/20 bg-black/35"
              }`}
            >
              <span
                className={`font-extrabold ${
                  reward ? "text-cinema-yellow" : "text-white/55"
                } ${compact ? "text-[9px]" : "text-[10px]"}`}
              >
                {n}
              </span>
              {gift ? (
                <span
                  className={`mt-0.5 max-w-[90%] truncate text-center font-bold leading-none text-cinema-yellow ${
                    compact ? "text-[6px]" : "text-[7px]"
                  }`}
                >
                  {gift.short}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <ul className={`mt-3 space-y-1 ${compact ? "text-[8px]" : "text-[10px]"}`}>
        {LOYALTY_REWARDS.map((r) => (
          <li key={r.visit} className="flex items-baseline justify-between gap-2 font-bold">
            <span className="text-white/45">Visit {r.visit}</span>
            <span className="text-green">{r.label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
        <div className="min-w-0">
          <p
            className={`font-extrabold tracking-[0.16em] text-white/50 uppercase ${
              compact ? "text-[7px]" : "text-[8px]"
            }`}
          >
            Scan · explore
          </p>
          <p
            className={`mt-0.5 truncate font-semibold text-white/75 ${
              compact ? "text-[8px]" : "text-[10px]"
            }`}
          >
            cafetribeca.in/loyalty
          </p>
          <p
            className={`mt-1 font-semibold text-white/40 ${
              compact ? "text-[7px]" : "text-[9px]"
            }`}
          >
            {brand.shortPlace}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrDataUrl}
          alt="QR to Tribeca loyalty page"
          width={compact ? 72 : 88}
          height={compact ? 72 : 88}
          className={`shrink-0 rounded-md bg-white p-1 ${
            compact ? "h-[4.5rem] w-[4.5rem]" : "h-24 w-24"
          }`}
        />
      </div>
    </article>
  );
}
