import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Visit Tribeca Cafe Kompally · Hours, Address & Parties",
  description:
    "Visit Tribeca Cafe Kompally, Hyderabad — address, hours 8 AM–11:30 PM, breakfast 8–11 AM, student 10% off, parties & banquet tables. Google profile, WhatsApp & tickets.",
  openGraph: {
    title: "Visit Tribeca Cafe Kompally",
    description:
      "Hours, address, breakfast, student discount, live music, parties and banquet seating in Kompally, Hyderabad.",
    url: "https://cafetribeca.in/visit",
    type: "website",
  },
  alternates: { canonical: "https://cafetribeca.in/visit" },
};

const sections = [
  {
    id: "hours",
    title: "Hours",
    body: `${brand.hours.days}. We’re open from ${brand.hours.open} to ${brand.hours.close} every day.`,
  },
  {
    id: "breakfast",
    title: "Breakfast",
    body: `Start the day with us — breakfast is served from ${brand.breakfast.from} to ${brand.breakfast.to}.`,
  },
  {
    id: "students",
    title: "Student offer",
    body: `${brand.studentOffer}. Show a valid student ID at the cafe.`,
  },
  {
    id: "music",
    title: "Live music",
    body: `${brand.liveMusic}. Check tickets for Folk Night, Sundowner, and upcoming nights.`,
  },
  {
    id: "parties",
    title: "Parties we undertake",
    body: `${brand.parties}. Tell us the date, headcount, and vibe — we’ll help plan the table.`,
  },
  {
    id: "banquet",
    title: "Banquet table & private party",
    body: `${brand.banquet}. Ideal for birthdays, office groups, and private celebrations. Message us on WhatsApp to reserve.`,
  },
] as const;

export default function VisitPage() {
  const waParty = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — I’d like to book a banquet / private party table.",
  )}`;
  const waVisit = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hi Tribeca — question about hours / booking a table.",
  )}`;

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <article className="mx-auto max-w-lg px-5 pt-24 pb-16 md:px-6">
        <Image
          src={brand.logoWhite}
          alt="Tribeca Cafe"
          width={56}
          height={84}
          className="h-12 w-auto"
        />
        <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-green uppercase">
          Visit · SEO guide
        </p>
        <h1 className="font-display mt-2 text-4xl tracking-tight text-ink">
          Everything about {brand.name}
        </h1>
        <p className="mt-3 text-sm font-semibold leading-relaxed text-muted">
          Cafe in {brand.shortPlace}. Open daily, breakfast mornings, weekend live music, student
          discount, parties, and banquet / private party seating — all in one place.
        </p>

        <p className="mt-5 rounded-xl border border-line bg-bg-2 px-3.5 py-3 text-xs font-semibold text-muted">
          <span className="font-extrabold text-ink">{brand.hours.label}</span>
          <br />
          {brand.address}
        </p>

        <div className="mt-8 space-y-8">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`}>
              <h2
                id={`h-${s.id}`}
                className="font-display text-2xl tracking-tight text-ink"
              >
                {s.title}
              </h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-muted">{s.body}</p>
              {s.id === "banquet" ? (
                <a
                  href={waParty}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex rounded-full bg-orange px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-pink hover:text-white"
                >
                  Book banquet / private party
                </a>
              ) : null}
              {s.id === "music" ? (
                <Link
                  href="/tickets"
                  className="mt-4 inline-flex rounded-full bg-green px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-orange"
                >
                  See tickets
                </Link>
              ) : null}
            </section>
          ))}
        </div>

        <section id="location" className="mt-10" aria-labelledby="h-location">
          <h2 id="h-location" className="font-display text-2xl tracking-tight text-ink">
            Location
          </h2>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-muted">
            {brand.address}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={brand.googleProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full border border-blue px-4 py-2 text-xs font-extrabold text-blue"
            >
              Google profile
            </a>
            <a
              href={brand.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full border border-line px-4 py-2 text-xs font-extrabold text-ink"
            >
              Get directions
            </a>
            <a
              href={brand.phoneTel}
              className="inline-flex rounded-full border border-line px-4 py-2 text-xs font-extrabold text-ink"
            >
              Call {brand.phoneDisplay}
            </a>
            <a
              href={waVisit}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full border border-green px-4 py-2 text-xs font-extrabold text-green"
            >
              WhatsApp
            </a>
          </div>
        </section>

        <section id="faq" className="mt-10" aria-labelledby="h-faq">
          <h2 id="h-faq" className="font-display text-2xl tracking-tight text-ink">
            Quick answers
          </h2>
          <dl className="mt-4 space-y-4 text-sm font-semibold text-muted">
            <div>
              <dt className="font-extrabold text-ink">What time does Tribeca Cafe open?</dt>
              <dd className="mt-1">{brand.hours.label}.</dd>
            </div>
            <div>
              <dt className="font-extrabold text-ink">Do you serve breakfast?</dt>
              <dd className="mt-1">Yes — {brand.breakfast.label}.</dd>
            </div>
            <div>
              <dt className="font-extrabold text-ink">Is there a student discount?</dt>
              <dd className="mt-1">{brand.studentOffer}.</dd>
            </div>
            <div>
              <dt className="font-extrabold text-ink">Can we book a private party or banquet table?</dt>
              <dd className="mt-1">
                Yes. {brand.banquet}{" "}
                <a href={waParty} className="text-orange underline-offset-2 hover:underline">
                  WhatsApp to book
                </a>
                .
              </dd>
            </div>
          </dl>
        </section>

        <p className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
          <Link href="/loyalty" className="text-cinema-yellow transition hover:text-ink">
            Loyalty punch card
          </Link>
          <Link href="/" className="text-muted transition hover:text-ink">
            ← Back home
          </Link>
        </p>
      </article>
    </main>
  );
}
