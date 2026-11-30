import Link from "next/link";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

export const metadata = {
  title: "Refunds · Tribeca Cafe",
  description: "Refund and cancellation policy for Tribeca Cafe tickets.",
};

export default function RefundsPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <article className="mx-auto max-w-lg px-5 pt-28 pb-16 md:px-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-green uppercase">Legal</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight text-ink">Refunds</h1>
        <p className="mt-3 text-sm font-semibold text-muted">
          How cancellations and refunds work
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed font-semibold text-muted">
          <section>
            <h2 className="font-display text-xl text-ink">Standard tickets</h2>
            <p className="mt-2">
              Ticket sales are generally final once payment succeeds. If an event is cancelled by{" "}
              {brand.name}, you will get a full refund to the original payment method or an
              equivalent credit, as we confirm with you.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Reschedule</h2>
            <p className="mt-2">
              If we move the event date, your ticket stays valid for the new date unless we offer a
              refund window in writing (WhatsApp / SMS / email).
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Payment issues</h2>
            <p className="mt-2">
              Charged but no ticket? Call technical support{" "}
              <a
                href={brand.supportPhoneTel}
                className="text-ink underline-offset-2 hover:underline"
              >
                {brand.supportPhoneDisplay}
              </a>{" "}
              with your order / payment reference and we will fix issuance or reverse the charge.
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
