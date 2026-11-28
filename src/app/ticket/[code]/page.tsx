import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Nav } from "@/components/Nav";
import { brand } from "@/lib/brand";
import { makeTicketQrDataUrl } from "@/lib/qr";
import { findTicketByCode } from "@/lib/tickets-db";
import { ticketLabel, type TicketOptionId } from "@/lib/tickets";
import { selfSaveWhatsAppLink, ticketWhatsAppMessage } from "@/lib/whatsapp";

async function TicketBody({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const ticket = await findTicketByCode(code);
  if (!ticket) notFound();

  const qrDataUrl = await makeTicketQrDataUrl(ticket.qrPayload);
  const eventLabel = ticketLabel(ticket.eventKey as TicketOptionId);
  const ticketPageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/ticket/${code}`;
  const waLink = ticket.whatsapp
    ? selfSaveWhatsAppLink(
        ticket.whatsapp,
        ticketWhatsAppMessage({
          name: "Guest",
          code,
          eventLabel,
          ticketPageUrl,
        }),
      )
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
      <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-orange uppercase">
        Your entry QR
      </p>
      <h1 className="font-display mt-2 text-3xl tracking-tight text-ink">{eventLabel}</h1>
      <p className="mt-2 text-sm font-semibold text-muted">Code · {ticket.code}</p>

      <div className="mx-auto mt-8 inline-block rounded-[1.5rem] border border-line bg-white p-4 shadow-[var(--shadow)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrDataUrl} alt={`QR ${ticket.code}`} className="h-56 w-56" />
      </div>

      {ticket.checkedIn ? (
        <p className="mt-4 text-sm font-bold text-green">Already checked in</p>
      ) : (
        <p className="mt-4 text-sm font-semibold text-muted">Show this at Tribeca entry</p>
      )}

      {waLink ? (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-green px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-orange"
        >
          Save to WhatsApp
        </a>
      ) : null}

      <Link href="/tickets" className="mt-4 block text-sm font-bold text-muted hover:text-ink">
        ← Tickets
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
      <Suspense fallback={<div className="p-10 text-center text-muted">Loading ticket…</div>}>
        <TicketBody params={params} />
      </Suspense>
    </main>
  );
}
