"use client";

import { Show, SignInButton, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Nav } from "@/components/Nav";

const links = [
  { href: "/tickets?tab=mine", label: "My tickets", hint: "Upcoming QRs & past nights" },
  { href: "/donate", label: "Donations", hint: "Feed someone · see gift history" },
  { href: "/tickets", label: "Book events", hint: "Swipe flyers and buy" },
  { href: "/privacy", label: "Privacy", hint: "How we handle your data" },
  { href: "/terms", label: "Terms", hint: "Booking rules" },
  { href: "/refunds", label: "Refunds", hint: "Refund policy" },
] as const;

export default function AccountPage() {
  const { user, isLoaded } = useUser();

  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <p className="text-[10px] font-bold tracking-[0.22em] text-blue uppercase">You</p>
        <h1 className="font-display mt-1 text-3xl tracking-tight text-ink">Settings</h1>
        <p className="mt-2 text-sm font-semibold text-muted">
          Tickets, donations, and account links in one place.
        </p>

        {!isLoaded ? (
          <p className="mt-8 text-sm text-muted">Loading…</p>
        ) : (
          <>
            <Show when="signed-out">
              <div className="mt-8 rounded-xl border border-line bg-bg-2 p-5 text-center">
                <p className="text-sm font-semibold text-muted">Login to sync tickets & donations</p>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="mt-3 rounded-full bg-pink px-5 py-2 text-sm font-extrabold text-white"
                  >
                    Login
                  </button>
                </SignInButton>
              </div>
            </Show>

            <Show when="signed-in">
              <p className="mt-6 text-sm font-bold text-ink">
                {user?.fullName || user?.primaryEmailAddress?.emailAddress || "Guest"}
              </p>
            </Show>

            <nav className="mt-6 space-y-2">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-line bg-bg-2 px-4 py-3 transition hover:border-green"
                >
                  <span>
                    <span className="block text-sm font-extrabold text-ink">{item.label}</span>
                    <span className="block text-[11px] font-semibold text-muted">{item.hint}</span>
                  </span>
                  <span className="text-muted">→</span>
                </Link>
              ))}
            </nav>

            <section className="mt-8 rounded-xl border border-line bg-bg-2 px-4 py-4">
              <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
                AI (coming soon)
              </p>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-muted">
                Gemini will help with smarter copy and event tips. Add{" "}
                <code className="text-ink">GEMINI_API_KEY</code> in env when you&apos;re ready — no
                key wired yet.
              </p>
            </section>
          </>
        )}

        <Link href="/" className="mt-8 block text-center text-sm font-bold text-muted hover:text-ink">
          ← Back home
        </Link>
      </div>
    </main>
  );
}
