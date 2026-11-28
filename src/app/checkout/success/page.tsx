import Link from "next/link";
import { Suspense } from "react";
import { Nav } from "@/components/Nav";

async function SuccessBody({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 pt-28 pb-16 text-center">
      <p className="text-[11px] font-bold tracking-[0.22em] text-green uppercase">Confirmed</p>
      <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-ink">
        See you at
        <br />
        <span className="kinetic-gradient-text">Tribeca</span>
      </h1>
      <p className="mt-4 text-sm font-semibold text-muted">
        Payment received{order_id ? ` · ${order_id}` : ""}.
      </p>
      <Link
        href="/tickets?tab=mine"
        className="mt-10 inline-flex rounded-full bg-green px-7 py-3.5 text-sm font-extrabold text-white hover:bg-green-hot"
      >
        My tickets
      </Link>
      <Link
        href="/"
        className="mt-4 block text-sm font-bold text-muted transition hover:text-ink"
      >
        ← Back home
      </Link>
    </div>
  );
}

export default function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <SuccessBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
