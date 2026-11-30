"use client";

import { useCallback, useEffect, useState } from "react";

type SalesEventRow = {
  eventId: string;
  label: string;
  ticketsSold: number;
  guests: number;
  checkedIn: number;
  collectedRupees: number;
  awaitingRupees: number;
  awaitingTickets: number;
};

type SalesRecentOrder = {
  id: string;
  eventLabel: string;
  amountRupees: number;
  status: string;
  quantity: number;
  whatsapp?: string | null;
  createdAt: string;
};

type SalesStats = {
  collectedRupees: number;
  donationsRupees: number;
  paidOrders: number;
  ticketsSold: number;
  guests: number;
  checkedIn: number;
  awaitingPayment: { orders: number; tickets: number; rupees: number };
  pendingOnline: { orders: number; rupees: number };
  byEvent: SalesEventRow[];
  recentPaid: SalesRecentOrder[];
};

function formatRupees(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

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

export function AdminSales() {
  const [stats, setStats] = useState<SalesStats | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not load sales");
        setStats(null);
        return;
      }
      setStats(data as SalesStats);
    } catch {
      setMsg("Could not load sales");
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (loading && !stats) {
    return <p className="mt-8 text-sm font-semibold text-muted">Loading sales…</p>;
  }

  if (!stats) {
    return (
      <div className="mt-8 space-y-3">
        <p className="text-sm font-bold text-pink">{msg || "No sales data"}</p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="rounded-full border border-line px-4 py-2 text-xs font-extrabold text-ink"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-ink">Sales</h2>
          <p className="mt-1 text-sm font-semibold text-muted">
            Paid tickets only. Venue / pending sit under awaiting.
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

      <div className="grid grid-cols-2 gap-2.5">
        <StatCard label="Collected" value={formatRupees(stats.collectedRupees)} accent="text-green" />
        <StatCard label="Tickets sold" value={String(stats.ticketsSold)} />
        <StatCard label="Guests" value={String(stats.guests)} hint="Couples count as 2" />
        <StatCard
          label="Checked in"
          value={`${stats.checkedIn}`}
          hint={stats.ticketsSold ? `${Math.round((stats.checkedIn / stats.ticketsSold) * 100)}%` : undefined}
        />
      </div>

      {(stats.awaitingPayment.orders > 0 || stats.pendingOnline.orders > 0 || stats.donationsRupees > 0) && (
        <div className="space-y-2 rounded-[1.25rem] border border-line bg-bg-2 p-4">
          {stats.awaitingPayment.orders > 0 ? (
            <p className="text-sm font-bold text-ink">
              Awaiting pay · {stats.awaitingPayment.tickets} tickets ·{" "}
              <span className="text-blue">{formatRupees(stats.awaitingPayment.rupees)}</span>
            </p>
          ) : null}
          {stats.pendingOnline.orders > 0 ? (
            <p className="text-sm font-semibold text-muted">
              Online unpaid · {stats.pendingOnline.orders} · {formatRupees(stats.pendingOnline.rupees)}
            </p>
          ) : null}
          {stats.donationsRupees > 0 ? (
            <p className="text-sm font-semibold text-muted">
              Donations · {formatRupees(stats.donationsRupees)}
            </p>
          ) : null}
          <p className="text-xs font-semibold text-muted">
            {stats.paidOrders} paid order{stats.paidOrders === 1 ? "" : "s"}
          </p>
        </div>
      )}

      <section className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">By event</h3>
        {stats.byEvent.length === 0 ? (
          <p className="rounded-2xl border border-line bg-bg-2 px-4 py-5 text-sm font-semibold text-muted">
            No ticket sales yet.
          </p>
        ) : (
          stats.byEvent.map((row) => (
            <article
              key={row.eventId}
              className="rounded-[1.25rem] border border-line bg-bg-2 p-4"
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-xl text-ink">{row.label}</p>
                <p className="text-sm font-extrabold text-green">{formatRupees(row.collectedRupees)}</p>
              </div>
              <p className="mt-1.5 text-sm font-bold text-ink">
                {row.ticketsSold} ticket{row.ticketsSold === 1 ? "" : "s"} · {row.guests} guests ·{" "}
                {row.checkedIn} in
              </p>
              {row.awaitingTickets > 0 ? (
                <p className="mt-1 text-xs font-semibold text-blue">
                  Awaiting · {row.awaitingTickets} · {formatRupees(row.awaitingRupees)}
                </p>
              ) : null}
            </article>
          ))
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted">
          Recent paid
        </h3>
        {stats.recentPaid.length === 0 ? (
          <p className="rounded-2xl border border-line bg-bg-2 px-4 py-5 text-sm font-semibold text-muted">
            No paid bookings yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {stats.recentPaid.map((o) => (
              <li
                key={o.id}
                className="rounded-2xl border border-line bg-bg-2 px-3.5 py-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="min-w-0 truncate text-sm font-bold text-ink">{o.eventLabel}</p>
                  <p className="shrink-0 text-sm font-extrabold text-green">
                    {formatRupees(o.amountRupees)}
                  </p>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-muted">
                  {formatWhen(o.createdAt)}
                  {o.whatsapp ? ` · ${o.whatsapp}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-[1.25rem] border border-line bg-bg-2 px-3.5 py-3.5">
      <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className={`mt-1 font-display text-2xl tracking-tight text-ink ${accent || ""}`}>{value}</p>
      {hint ? <p className="mt-0.5 text-[0.7rem] font-semibold text-muted">{hint}</p> : null}
    </div>
  );
}
