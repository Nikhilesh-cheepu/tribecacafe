import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { GoogleMapsIcon, InstagramIcon } from "./BrandIcons";

const legal = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" },
] as const;

export function Footer() {
  return (
    <footer className="relative mt-auto border-t border-line bg-bg-2">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pink/40 to-transparent"
        aria-hidden
      />
      <div className="mx-auto max-w-lg px-5 py-12 md:max-w-xl md:px-6">
        <div className="flex items-start gap-4">
          <Image
            src={brand.logoWhite}
            alt=""
            width={48}
            height={72}
            className="h-14 w-auto shrink-0 opacity-95"
          />
          <div>
            <p className="font-display text-xl tracking-tight text-ink">{brand.name}</p>
            <p className="mt-1 text-sm font-semibold text-muted">{brand.address}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <a
            href={brand.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 border-b border-line py-3 text-sm font-bold text-ink transition hover:text-pink"
          >
            <InstagramIcon className="h-5 w-5 text-pink" />
            <span>Follow on Instagram</span>
            <span className="ml-auto text-muted transition group-hover:text-pink" aria-hidden>
              →
            </span>
          </a>
          <a
            href={brand.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 border-b border-line py-3 text-sm font-bold text-ink transition hover:text-blue"
          >
            <GoogleMapsIcon className="h-5 w-5" />
            <span>Find us on Google</span>
            <span className="ml-auto text-muted transition group-hover:text-blue" aria-hidden>
              →
            </span>
          </a>
          <a
            href={brand.phoneTel}
            className="group flex items-center justify-between border-b border-line py-3 text-sm font-bold text-ink transition hover:text-green"
          >
            <span>
              Call <span className="tracking-wide">{brand.phoneDisplay}</span>
            </span>
            <span className="text-muted transition group-hover:text-green" aria-hidden>
              →
            </span>
          </a>
        </div>

        <nav
          aria-label="Legal"
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold tracking-wide text-muted"
        >
          {legal.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-ink">
              {item.label}
            </Link>
          ))}
          <Link href="/tickets" className="transition hover:text-ink">
            Tickets
          </Link>
        </nav>

        <p className="mt-8 text-[11px] font-semibold tracking-wide text-muted/80">
          © 2026 {brand.name} · Kompally
        </p>
      </div>
    </footer>
  );
}
