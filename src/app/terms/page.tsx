import Link from "next/link";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

export const metadata = {
  title: "Terms · Tribeca Cafe",
  description: "Terms for booking Tribeca Cafe event tickets online.",
};

export default function TermsPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <article className="mx-auto max-w-lg px-5 pt-28 pb-16 md:px-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-orange uppercase">Legal</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight text-ink">Terms</h1>
        <p className="mt-3 text-sm font-semibold text-muted">
          Booking tickets on cafetribeca.in
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed font-semibold text-muted">
          <section>
            <h2 className="font-display text-xl text-ink">Tickets</h2>
            <p className="mt-2">
              Online tickets are valid only for the event and date shown at purchase. Show your QR
              (or ticket code) at entry. Transfer is allowed only if the original buyer shares the
              ticket link; misuse may void entry.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Venue</h2>
            <p className="mt-2">
              Events are at {brand.name}, {brand.address}. House rules, age limits, and security
              checks at the door apply. Management may refuse entry without refund if rules are
              broken.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Changes</h2>
            <p className="mt-2">
              Line-ups, timings, or weather-related changes may happen. We will update guests when
              we can. See also our{" "}
              <Link href="/refunds" className="text-ink underline-offset-2 hover:underline">
                refund policy
              </Link>
              .
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Contact</h2>
            <p className="mt-2">
              Call{" "}
              <a href={brand.phoneTel} className="text-ink underline-offset-2 hover:underline">
                {brand.phoneDisplay}
              </a>{" "}
              for booking help.
            </p>
          </section>
        </div>

        <Link
          href="/"
          className="mt-12 inline-block text-xs font-bold tracking-wide text-pink transition hover:text-ink"
        >
          ← Back home
        </Link>
      </article>
    </main>
  );
}
