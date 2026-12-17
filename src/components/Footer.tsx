"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { brand } from "@/lib/brand";
import { CHRISTMAS } from "@/lib/season";

function FooterInner() {
  const path = usePathname();
  if (
    path.startsWith("/tickets") ||
    path.startsWith("/checkout") ||
    path.startsWith("/admin") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up") ||
    path.startsWith("/donate") ||
    path.startsWith("/account") ||
    path.startsWith("/loyalty/print")
  ) {
    return null;
  }

  return (
    <footer className="relative mt-auto border-t border-white/10 bg-black">
      {CHRISTMAS ? <div className="xmas-drift" aria-hidden /> : null}
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-3">
          <Image
            src={brand.logoWhite}
            alt=""
            width={32}
            height={46}
            className="h-9 w-auto opacity-90"
          />
          <div>
            <p className="text-sm font-extrabold text-white">{brand.name}</p>
            <p className="text-[11px] font-semibold text-white/40">{brand.shortPlace}</p>
            <p className="mt-1 max-w-xs text-[10px] font-semibold leading-relaxed text-white/30">
              {brand.address}
            </p>
            <a
              href={brand.phoneTel}
              className="mt-1 block text-xs font-semibold text-white/45 transition hover:text-cinema-yellow"
            >
              Call · {brand.phoneDisplay}
            </a>
            <p className="mt-1 text-[10px] font-semibold text-white/30">
              Site / ticket help ·{" "}
              <a
                href={brand.supportPhoneTel}
                className="underline-offset-2 hover:text-white/55 hover:underline"
              >
                {brand.supportPhoneDisplay}
              </a>
            </p>
            <a
              href={brand.googleProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[10px] font-bold tracking-wide text-blue uppercase transition hover:text-white"
            >
              Google profile →
            </a>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-white/45"
        >
          <Link href="/visit" className="transition hover:text-white">
            Visit
          </Link>
          <Link href="/loyalty" className="transition hover:text-white">
            Loyalty
          </Link>
          <Link href="/tickets" className="transition hover:text-white">
            Tickets
          </Link>
          <Link href="/donate" className="transition hover:text-white">
            Donate
          </Link>
          <Link href="/privacy" className="transition hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="transition hover:text-white">
            Terms
          </Link>
        </nav>

        <p className="text-[11px] font-semibold text-white/30">
          {CHRISTMAS ? (
            <span className="mr-2 font-extrabold text-cinema-yellow">Merry Christmas ❄</span>
          ) : null}
          © 2026 Tribeca
        </p>
      </div>
    </footer>
  );
}

export function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterInner />
    </Suspense>
  );
}
