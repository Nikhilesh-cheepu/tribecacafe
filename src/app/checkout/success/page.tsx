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
    <div className="mx-auto max-w-lg px-5 pt-28 pb-16 text-center md:px-8">
      <p className="text-xs tracking-[0.3em] text-brass uppercase">Confirmed</p>
      <h1 className="font-display mt-4 text-4xl tracking-tight text-ink md:text-5xl">
        See you at
        <br />
        <span className="text-brass">Tribeca</span>
      </h1>
      <p className="mt-5 text-muted">
        Payment received{order_id ? ` · ${order_id}` : ""}. Ticket SMS / QR comes next.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex rounded-full bg-brass px-7 py-3.5 text-sm font-medium text-bg transition hover:bg-brass-hot"
      >
        Back home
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
    <main className="min-h-[100svh]">
      <Nav />
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading…</div>}>
        <SuccessBody searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
