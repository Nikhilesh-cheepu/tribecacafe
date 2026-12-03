"use client";

import { useCallback, useEffect, useState } from "react";

type PendingOrder = {
  id: string;
  ticketType: string;
  eventLabel: string;
  amount: number;
  whatsapp?: string | null;
  holderName?: string | null;
  utr?: string | null;
  paymentProofUrl?: string | null;
  paymentNote?: string | null;
  createdAt?: string;
};

export function AdminApprovals() {
  const [orders, setOrders] = useState<PendingOrder[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not load approvals");
      return;
    }
    setOrders(data.orders || []);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function act(orderId: string, action: "approve" | "reject") {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Action failed");
        return;
      }
      setMsg(action === "approve" ? "Ticket approved" : "Order rejected");
      await refresh();
      if (data.waLink && typeof window !== "undefined") {
        window.open(data.waLink as string, "_blank", "noopener,noreferrer");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <div>
        <h2 className="font-display text-2xl tracking-tight text-ink">Ticket approvals</h2>
        <p className="mt-1 text-sm font-semibold text-muted">
          Review payment proof, then approve or reject. You’ll see amount + UTR here.
        </p>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-2xl border border-line bg-bg-2 px-4 py-6 text-sm font-semibold text-muted">
          No tickets waiting for approval.
        </p>
      ) : (
        orders.map((o) => (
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
            ) : null}
            {o.utr ? (
              <p className="mt-1 font-mono text-xs text-muted">UTR · {o.utr}</p>
            ) : null}
            {o.paymentNote ? (
              <p className="mt-1 text-xs font-semibold text-muted">{o.paymentNote}</p>
            ) : null}
            {o.paymentProofUrl ? (
              <a
                href={o.paymentProofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-bold text-blue underline-offset-2 hover:underline"
              >
                View payment proof
              </a>
            ) : null}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => void act(o.id, "approve")}
                className="flex-1 rounded-full bg-green px-4 py-2.5 text-xs font-extrabold text-black disabled:opacity-40"
              >
                Approve ticket
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void act(o.id, "reject")}
                className="flex-1 rounded-full border border-line px-4 py-2.5 text-xs font-extrabold text-ink disabled:opacity-40"
              >
                Reject
              </button>
            </div>
          </article>
        ))
      )}

      {msg ? <p className="text-sm font-bold text-pink">{msg}</p> : null}
    </div>
  );
}
