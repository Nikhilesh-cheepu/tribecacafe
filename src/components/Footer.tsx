"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { brand } from "@/lib/brand";

const legal = [
  { href: "/visit", label: "Visit & hours" },
  { href: "/visit#banquet", label: "Banquet / parties" },
  { href: "/tickets", label: "Tickets" },
  { href: "/donate", label: "Donate" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" },
] as const;

function FooterInner() {
  const path = usePathname();
  // Keep tickets/checkout/auth one-screen — no footer taking space
  if (
    path.startsWith("/tickets") ||
    path.startsWith("/checkout") ||
    path.startsWith("/admin") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up") ||
    path.startsWith("/donate") ||
    path.startsWith("/account")
  ) {
    return null;
  }

  const wide = path === "/" || path.startsWith("/visit");

  return (
    <footer className="relative mt-auto border-t border-white/10 bg-black">
      <div className={`mx-auto px-5 py-10 md:px-8 ${wide ? "max-w-6xl" : "max-w-lg md:max-w-xl"}`}>
        <div className="flex items-start gap-3">
          <Image
            src={brand.logoWhite}
            alt=""
            width={40}
            height={60}
            className="h-11 w-auto shrink-0 opacity-95"
          />
          <div>
            <p className="font-cinema text-2xl tracking-wide text-ink">TRIBECA</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{brand.hours.label}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{brand.address}</p>
          </div>
        </div>

        <p className="mt-5 rounded-xl border border-orange/30 bg-orange/10 px-3.5 py-3 text-xs font-semibold leading-relaxed text-muted">
          This website is still under development. For queries or any technical issues, call{" "}
          <a href={brand.phoneTel} className="font-extrabold text-orange">
            {brand.phoneDisplay}
          </a>
          .
        </p>

        <section
          aria-label="Donate a meal"
          className="mt-5 rounded-2xl border border-green/25 bg-green/10 px-4 py-4"
        >
          <p className="font-display text-xl tracking-tight text-ink">Feed someone hungry</p>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-muted">
            Give any amount online. It lands as a meal for someone who needs it — and stays in
            your donation history.
          </p>
          <Link
            href="/donate"
            className="mt-3 inline-flex rounded-full bg-green px-4 py-2 text-xs font-extrabold text-black transition hover:bg-orange"
          >
            Donate & pay
          </Link>
        </section>

        <nav
          aria-label="Legal"
          className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold tracking-wide text-muted"
        >
          {legal.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="mt-5 text-[11px] font-semibold tracking-wide text-muted/80">
          © 2026 {brand.name}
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
