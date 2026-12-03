"use client";

import { useCallback, useEffect, useState } from "react";

type VenueOrder = {
  id: string;
  eventLabel: string;
  amount: number;
  status: string;
  paid: boolean;
  whatsapp?: string | null;
  holderName?: string | null;
  codes: string[];
  createdAt: string;
  payUrl: string;
  ticketUrl?: string | null;
};

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminVenueHolds() {
  const [orders, setOrders] = useState<VenueOrder[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/venue-orders");
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not load venue bookings");
      return;
    }
    setOrders(data.orders || []);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function openWa(waLink?: string | null) {
    if (waLink && typeof window !== "undefined") {
      window.open(waLink, "_blank", "noopener,noreferrer");
    }
  }

  async function act(
    orderId: string,
    action: "wa_pay" | "wa_qr" | "mark_paid",
  ) {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/venue-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Action failed");
        return;
      }
      if (action === "mark_paid") {
        setMsg(data.alreadyPaid ? "Already paid" : "Marked paid · opening WhatsApp QR");
        await refresh();
      } else if (action === "wa_pay") {
        setMsg("Opening WhatsApp · payment link");
      } else {
        setMsg("Opening WhatsApp · ticket QR");
      }
      openWa(data.waLink);
    } finally {
      setLoading(false);
    }
  }

  const unpaid = orders.filter((o) => !o.paid);
  const paid = orders.filter((o) => o.paid);

  return (
    <div className="mt-4 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-ink">Venue pay</h2>
          <p className="mt-1 text-sm font-semibold text-muted">
            Guests who chose pay at venue — WhatsApp a payment link or their QR.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-extrabold text-ink disabled:opacity-40"
        >
          Refresh
        </button>
      </div>

      {msg ? <p className="text-sm font-bold text-pink">{msg}</p> : null}

      <section className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
          Awaiting payment · {unpaid.length}
        </h3>
        {unpaid.length === 0 ? (
          <p className="rounded-2xl border border-line bg-bg-2 px-4 py-5 text-sm font-semibold text-muted">
            No unpaid venue holds.
          </p>
        ) : (
          unpaid.map((o) => (
            <article
              key={o.id}
              className="rounded-[1.25rem] border border-line bg-bg-2 p-4"
            >
              <p className="font-display text-xl text-ink">{o.eventLabel}</p>
              {o.holderName ? (
                <p className="mt-1 text-sm font-bold text-ink">Guest · {o.holderName}</p>
              ) : null}
              <p className="mt-1 text-sm font-bold text-green">₹{o.amount}</p>
              {o.whatsapp ? (
                <p className="mt-2 text-sm font-semibold text-muted">WA · {o.whatsapp}</p>
              ) : (
                <p className="mt-2 text-sm font-semibold text-orange">No WhatsApp number</p>
              )}
              {o.codes[0] ? (
                <p className="mt-1 font-mono text-xs text-muted">{o.codes.join(" · ")}</p>
              ) : null}
              <p className="mt-1 text-xs font-semibold text-muted">{formatWhen(o.createdAt)}</p>

              <div className="mt-4 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={loading || !o.whatsapp}
                  onClick={() => void act(o.id, "wa_pay")}
                  className="w-full rounded-full bg-blue px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
                >
                  WhatsApp payment link
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void act(o.id, "mark_paid")}
                  className="w-full rounded-full bg-green px-4 py-2.5 text-xs font-extrabold text-black disabled:opacity-40"
                >
                  Mark paid · send QR
                </button>
                <button
                  type="button"
                  disabled={loading || !o.whatsapp || !o.codes[0]}
                  onClick={() => void act(o.id, "wa_qr")}
                  className="w-full rounded-full border border-line px-4 py-2.5 text-xs font-extrabold text-ink disabled:opacity-40"
                >
                  WhatsApp ticket / QR
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
          Paid at venue · send QR · {paid.length}
        </h3>
        {paid.length === 0 ? (
          <p className="rounded-2xl border border-line bg-bg-2 px-4 py-5 text-sm font-semibold text-muted">
            No door-paid venue bookings to resend.
          </p>
        ) : (
          paid.map((o) => (
            <article
              key={o.id}
              className="rounded-[1.25rem] border border-line bg-bg-2 p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-xl text-ink">{o.eventLabel}</p>
                <p className="text-sm font-extrabold text-green">₹{o.amount}</p>
              </div>
              {o.holderName ? (
                <p className="mt-1 text-sm font-bold text-ink">Guest · {o.holderName}</p>
              ) : null}
              {o.whatsapp ? (
                <p className="mt-2 text-sm font-semibold text-muted">WA · {o.whatsapp}</p>
              ) : null}
              {o.codes[0] ? (
                <p className="mt-1 font-mono text-xs text-muted">{o.codes.join(" · ")}</p>
              ) : null}
              <p className="mt-1 text-xs font-semibold text-green">Paid</p>
              <button
                type="button"
                disabled={loading || !o.whatsapp || !o.codes[0]}
                onClick={() => void act(o.id, "wa_qr")}
                className="mt-4 w-full rounded-full bg-green px-4 py-2.5 text-xs font-extrabold text-black disabled:opacity-40"
              >
                WhatsApp ticket / QR
              </button>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
