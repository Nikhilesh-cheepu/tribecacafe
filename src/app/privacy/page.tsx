import Link from "next/link";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";

export const metadata = {
  title: "Privacy policy · Tribeca Cafe",
  description: "How Tribeca Cafe handles your data for tickets and account access.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <article className="mx-auto max-w-lg px-5 pt-28 pb-16 md:px-6">
        <p className="text-[11px] font-bold tracking-[0.22em] text-blue uppercase">Legal</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight text-ink">Privacy policy</h1>
        <p className="mt-3 text-sm font-semibold text-muted">
          Last updated · November 2026
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed font-semibold text-muted">
          <section>
            <h2 className="font-display text-xl text-ink">What we collect</h2>
            <p className="mt-2">
              When you buy tickets or sign in, we may collect your name, phone number, email, and
              account details via Clerk. Order and ticket records (event, code, check-in status) are
              stored so you can access your tickets and our team can verify entry.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Payments</h2>
            <p className="mt-2">
              Ticket payments are processed online via Cashfree Payment Gateway (UPI, cards, net
              banking where enabled). You can also book and pay at the venue. We do not store card
              numbers or UPI PINs. Order and ticket status appear in My tickets after payment is
              confirmed.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">How we use data</h2>
            <p className="mt-2">
              We use your information to issue tickets, show QR codes, send WhatsApp / ticket links
              you request, run entry check-in, and improve the booking experience. We do not sell
              your personal data.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl text-ink">Contact</h2>
            <p className="mt-2">
              Cafe questions: call{" "}
              <a href={brand.phoneTel} className="text-ink underline-offset-2 hover:underline">
                {brand.phoneDisplay}
              </a>
              . Website / data issues:{" "}
              <a
                href={brand.supportPhoneTel}
                className="text-ink underline-offset-2 hover:underline"
              >
                {brand.supportPhoneDisplay}
              </a>
              . Or visit us at {brand.address}.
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
