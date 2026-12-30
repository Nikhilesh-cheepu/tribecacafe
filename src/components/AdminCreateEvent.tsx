"use client";

import { useEffect, useState } from "react";
import { formatTicketPrice, type CatalogEvent } from "@/lib/tickets";

export function AdminCreateEvent() {
  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [dayLabel, setDayLabel] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [blurb, setBlurb] = useState("");
  const [singlePrice, setSinglePrice] = useState("299");
  const [couplePrice, setCouplePrice] = useState("499");
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/events");
    const data = await res.json();
    if (res.ok) setEvents(data.events || []);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function onCreate() {
    setLoading(true);
    setMsg(null);
    try {
      if (singlePrice.trim() === "" || couplePrice.trim() === "") {
        throw new Error("Set a price, or choose Free");
      }

      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || name,
          dayLabel,
          dateLabel,
          blurb,
          singlePrice: Number(singlePrice),
          couplePrice: Number(couplePrice),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Create failed");

      const createdSlug = data.event?.id as string;
      if (file && createdSlug) {
        const form = new FormData();
        form.set("file", file);
        form.set("slug", createdSlug);
        const up = await fetch("/api/admin/events/upload", { method: "POST", body: form });
        const upData = await up.json();
        if (!up.ok) throw new Error(upData.error || "Upload failed");
      }

      setMsg(`Live · ${data.event?.name}`);
      setName("");
      setSlug("");
      setDayLabel("");
      setDateLabel("");
      setBlurb("");
      setFile(null);
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <p className="text-[11px] font-bold tracking-[0.22em] text-green uppercase">Create event</p>
      <h2 className="font-display text-2xl text-ink">New ticket flyer</h2>
      <p className="text-sm font-semibold text-muted">
        Upload cover art to Blob, set prices — appears on home + tickets swipe.
      </p>

      <label className="block">
        <span className="text-[10px] font-bold text-muted uppercase">Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
          placeholder="Folk Night"
        />
      </label>
      <label className="block">
        <span className="text-[10px] font-bold text-muted uppercase">Slug (optional)</span>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
          placeholder="folk-night"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Day</span>
          <input
            value={dayLabel}
            onChange={(e) => setDayLabel(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="Saturday"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Date</span>
          <input
            value={dateLabel}
            onChange={(e) => setDateLabel(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="5 Dec"
          />
        </label>
      </div>
      <label className="block">
        <span className="text-[10px] font-bold text-muted uppercase">Blurb</span>
        <textarea
          value={blurb}
          onChange={(e) => setBlurb(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
        />
      </label>
      <button
        type="button"
        onClick={() => {
          setSinglePrice("0");
          setCouplePrice("0");
        }}
        className="w-full rounded-full border border-green/40 bg-green/10 px-4 py-2.5 text-xs font-extrabold text-green"
      >
        {singlePrice === "0" && couplePrice === "0" ? "Free entry selected" : "Make both tickets Free"}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Single ₹</span>
          <input
            inputMode="numeric"
            value={singlePrice}
            onChange={(e) => setSinglePrice(e.target.value.replace(/\D/g, ""))}
            className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="0 for Free"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Couple ₹</span>
          <input
            inputMode="numeric"
            value={couplePrice}
            onChange={(e) => setCouplePrice(e.target.value.replace(/\D/g, ""))}
            className="mt-1 w-full rounded-xl border border-line bg-bg-2 px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="0 for Free"
          />
        </label>
      </div>
      <label className="block">
        <span className="text-[10px] font-bold text-muted uppercase">Cover image</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="mt-1 block w-full text-xs text-muted"
        />
      </label>

      <button
        type="button"
        disabled={loading || !name || !dayLabel || !dateLabel}
        onClick={() => void onCreate()}
        className="w-full rounded-full bg-green px-4 py-3 text-sm font-extrabold text-black disabled:opacity-40"
      >
        {loading ? "Saving…" : "Publish event"}
      </button>
      {msg ? <p className="text-sm font-bold text-pink">{msg}</p> : null}

      <div className="pt-4">
        <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
          Catalog · {events.length}
        </p>
        <ul className="mt-2 space-y-2">
          {events.map((e) => (
            <li
              key={e.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-bg-2 px-3 py-2"
            >
              {e.flyerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.flyerUrl} alt="" className="h-12 w-10 rounded object-cover" />
              ) : (
                <span
                  className="h-12 w-10 rounded"
                  style={{ background: e.flyerGradient }}
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-ink">{e.name}</p>
                <p className="text-[10px] font-semibold text-muted">
                  {e.day} · {e.date} · {formatTicketPrice(e.singlePrice)} / {formatTicketPrice(e.couplePrice)}
                  {e.live === false ? " · off" : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
