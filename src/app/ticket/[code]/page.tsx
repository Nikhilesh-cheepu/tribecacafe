import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";
import { ticketCodeShareMetadata } from "@/lib/event-og";
import { makeTicketQrDataUrl } from "@/lib/qr";
import { findTicketByCode, findTicketWithOrder } from "@/lib/tickets-db";
import { orderLabel } from "@/lib/tickets";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const ticket = await findTicketByCode(code);
  if (!ticket) {
    return { title: "Ticket · Tribeca Cafe" };
  }
  return ticketCodeShareMetadata({
    code: ticket.code,
    eventKey: ticket.eventKey,
    eventLabel: orderLabel(ticket.eventKey),
  });
}

async function TicketBody({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const ticket = await findTicketByCode(code);
  if (!ticket) notFound();

  const withOrder = await findTicketWithOrder(code);
  const order = withOrder?.order;
  const paymentPending =
    order?.status === "pay_at_venue" || order?.status === "pending";
  const rejected =
    order?.status === "rejected" ||
    Boolean(order?.paymentNote?.startsWith("Door reject:"));
  const verified = Boolean(ticket.checkedIn) && !rejected;
  const used = Boolean(ticket.checkedIn);
  const qrDataUrl = used ? null : await makeTicketQrDataUrl(ticket.qrPayload);
  const eventLabel = orderLabel(ticket.eventKey);
  const rejectReason = rejected
    ? (order?.paymentNote || "").replace(/^Door reject:\s*/i, "") || null
    : null;

  return (
    <div className="mx-auto max-w-md px-4 pt-24 pb-16 text-center">
      <Image
        src={brand.logoWhite}
        alt="Tribeca Cafe"
        width={72}
        height={108}
        className="mx-auto h-16 w-auto"
      />
      <p
        className={`mt-6 text-[11px] font-bold tracking-[0.22em] uppercase ${
          verified ? "text-green" : rejected ? "text-red" : "text-orange"
        }`}
      >
        {verified ? "Verified" : rejected ? "Rejected" : "Your entry QR"}
      </p>
      <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{eventLabel}</h1>
      <p className="mt-2 text-sm font-semibold text-muted">Code · {ticket.code}</p>

      {paymentPending && !used ? (
        <p className="mt-3 text-sm font-bold text-blue">Payment pending · pay at venue</p>
      ) : null}

      {qrDataUrl ? (
        <div className="mx-auto mt-8 inline-block rounded-[1.5rem] border border-line bg-white p-4 shadow-[var(--shadow)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt={`QR ${ticket.code}`} className="h-56 w-56" />
        </div>
      ) : verified ? (
        <div className="mx-auto mt-8 max-w-xs rounded-[1.5rem] border border-green/40 bg-green/10 px-4 py-10">
          <p className="text-sm font-extrabold text-green">Ticket verified</p>
          <p className="mt-2 text-xs font-semibold text-muted">
            Checked in at Tribeca. This QR can&apos;t be reused.
          </p>
        </div>
      ) : rejected ? (
        <div className="mx-auto mt-8 max-w-xs rounded-[1.5rem] border border-red/40 bg-red/10 px-4 py-10">
          <p className="text-sm font-extrabold text-red">Rejected at door</p>
          {rejectReason ? (
            <p className="mt-2 text-xs font-semibold text-muted">{rejectReason}</p>
          ) : (
            <p className="mt-2 text-xs font-semibold text-muted">
              This ticket is no longer valid for entry.
            </p>
          )}
        </div>
      ) : (
        <div className="mx-auto mt-8 max-w-xs rounded-[1.5rem] border border-orange/40 bg-orange/10 px-4 py-10">
          <p className="text-sm font-extrabold text-orange">QR unavailable</p>
        </div>
      )}

      {verified ? (
        <p className="mt-4 text-sm font-bold text-green">Entry complete</p>
      ) : rejected ? null : (
        <p className="mt-4 text-sm font-semibold text-muted">Show this at Tribeca entry</p>
      )}

      <Link
        href="/tickets?tab=mine"
        className="mt-8 block text-sm font-bold text-muted transition hover:text-ink"
      >
        ← My tickets
      </Link>
    </div>
  );
}

export default function TicketPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
        <TicketBody params={params} />
      </Suspense>
    </main>
  );
}
