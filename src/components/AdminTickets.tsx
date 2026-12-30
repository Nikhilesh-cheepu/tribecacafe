"use client";

import { useEffect, useState } from "react";
import { formatTicketPrice, type CatalogEvent } from "@/lib/tickets";

export function AdminTickets() {
  const [events, setEvents] = useState<CatalogEvent[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [dayLabel, setDayLabel] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [blurb, setBlurb] = useState("");
  const [details, setDetails] = useState("");
  const [singlePrice, setSinglePrice] = useState("299");
  const [couplePrice, setCouplePrice] = useState("499");
  const [paidSingle, setPaidSingle] = useState("299");
  const [paidCouple, setPaidCouple] = useState("499");
  const freeEntry = singlePrice === "0" && couplePrice === "0";
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [editCoverPreview, setEditCoverPreview] = useState<string | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/events");
    const data = await res.json();
    if (res.ok) setEvents(data.events || []);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function fileToBase64(f: File) {
    const buf = await f.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
    return btoa(binary);
  }

  async function generateAi(opts?: { silent?: boolean }) {
    if (!name || !dayLabel || !dateLabel) {
      if (!opts?.silent) setMsg("Add name, day, and date first");
      return null;
    }
    setAiLoading(true);
    if (!opts?.silent) setMsg(null);
    try {
      let imageBase64: string | undefined;
      let mimeType: string | undefined;
      if (file) {
        imageBase64 = await fileToBase64(file);
        mimeType = file.type || "image/jpeg";
      }
      const res = await fetch("/api/admin/events/ai-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, dayLabel, dateLabel, imageBase64, mimeType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI failed");
      setBlurb(data.blurb || "");
      setDetails(data.details || "");
      if (!opts?.silent) {
        setMsg(data.geminiConfigured ? "Details written" : "Draft details ready");
      }
      return data.blurbPacked as string;
    } catch (e) {
      if (!opts?.silent) setMsg(e instanceof Error ? e.message : "AI failed");
      return null;
    } finally {
      setAiLoading(false);
    }
  }

  async function onCreate() {
    setLoading(true);
    setMsg(null);
    try {
      let packed = blurb;
      if (details.trim()) {
        packed = `${blurb.trim()}\n---\n${details.trim()}`;
      } else if (!blurb.trim()) {
        const aiPacked = await generateAi({ silent: true });
        if (aiPacked) packed = aiPacked;
      }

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
          blurb: packed,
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

      setMsg(`Published · ${data.event?.name}`);
      setName("");
      setSlug("");
      setDayLabel("");
      setDateLabel("");
      setBlurb("");
      setDetails("");
      setFile(null);
      setSinglePrice("299");
      setCouplePrice("499");
      setPaidSingle("299");
      setPaidCouple("499");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function toggleLive(e: CatalogEvent) {
    setMsg(null);
    const res = await fetch(`/api/admin/events/${encodeURIComponent(e.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ live: e.live === false }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Could not update");
      return;
    }
    await refresh();
  }

  async function remove(e: CatalogEvent) {
    if (!confirm(`Delete “${e.name}” from the database? This cannot be undone.`)) return;
    setMsg(null);
    const res = await fetch(`/api/admin/events/${encodeURIComponent(e.id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Delete failed");
      return;
    }
    setMsg(`Deleted · ${e.name}`);
    await refresh();
  }

  function clearEditCover() {
    if (editCoverPreview) URL.revokeObjectURL(editCoverPreview);
    setEditCoverFile(null);
    setEditCoverPreview(null);
  }

  function openEdit(id: string) {
    if (editing === id) {
      setEditing(null);
      clearEditCover();
      return;
    }
    clearEditCover();
    setEditing(id);
  }

  function onPickEditCover(fileList: FileList | null) {
    const next = fileList?.[0] || null;
    if (editCoverPreview) URL.revokeObjectURL(editCoverPreview);
    setEditCoverFile(next);
    setEditCoverPreview(next ? URL.createObjectURL(next) : null);
  }

  async function uploadCover(slug: string, photo: File) {
    const upForm = new FormData();
    upForm.set("file", photo);
    upForm.set("slug", slug);
    const up = await fetch("/api/admin/events/upload", { method: "POST", body: upForm });
    const upData = await up.json();
    if (!up.ok) throw new Error(upData.error || "Cover upload failed");
    return upData as { url: string };
  }

  async function saveCoverNow(e: CatalogEvent) {
    if (!editCoverFile) {
      setMsg("Pick a cover photo first");
      return;
    }
    setCoverUploading(true);
    setMsg(null);
    try {
      await uploadCover(e.id, editCoverFile);
      clearEditCover();
      setMsg(`Cover updated · ${e.name}`);
      await refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Cover upload failed");
    } finally {
      setCoverUploading(false);
    }
  }

  async function saveEdit(e: CatalogEvent, form: HTMLFormElement) {
    setLoading(true);
    setMsg(null);
    try {
      const fd = new FormData(form);
      const nextSingle = String(fd.get("singlePrice") ?? "").trim();
      const nextCouple = String(fd.get("couplePrice") ?? "").trim();
      if (nextSingle === "" || nextCouple === "") {
        throw new Error("Set a price, or choose Free");
      }
      const res = await fetch(`/api/admin/events/${encodeURIComponent(e.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(fd.get("name") || ""),
          dayLabel: String(fd.get("day") || ""),
          dateLabel: String(fd.get("date") || ""),
          blurb: String(fd.get("blurb") || ""),
          singlePrice: Number(nextSingle),
          couplePrice: Number(nextCouple),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      if (editCoverFile) {
        await uploadCover(e.id, editCoverFile);
      }

      clearEditCover();
      setEditing(null);
      setMsg(`Saved · ${data.event?.name || e.name}`);
      await refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-5">
      <div>
        <p className="text-[11px] font-bold tracking-[0.22em] text-green uppercase">Tickets</p>
        <h2 className="font-display mt-1 text-2xl text-ink">Manage events</h2>
        <p className="mt-1 text-sm font-semibold text-muted">
          Create, turn live/off, change flyer, or delete.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">New ticket</p>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="Folk Night"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Slug (optional)</span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="folk-night"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Day</span>
            <input
              value={dayLabel}
              onChange={(e) => setDayLabel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
              placeholder="Saturday"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Date</span>
            <input
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
              placeholder="5 Dec"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Card blurb</span>
          <textarea
            value={blurb}
            onChange={(e) => setBlurb(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="Short line on the flyer"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Event details</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            placeholder="Shown under the ticket card on mobile"
          />
        </label>
        <button
          type="button"
          disabled={aiLoading || !name || !dayLabel || !dateLabel}
          onClick={() => void generateAi()}
          className="w-full rounded-full border border-blue/40 bg-blue/15 px-4 py-2.5 text-xs font-extrabold text-blue disabled:opacity-40"
        >
          {aiLoading ? "Writing…" : "Auto-write details"}
        </button>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg px-3 py-2.5">
          <span>
            <span className="block text-[10px] font-bold text-muted uppercase">Free entry</span>
            <span className="text-xs font-semibold text-muted">Both tickets cost ₹0</span>
          </span>
          <input
            type="checkbox"
            checked={freeEntry}
            onChange={(e) => {
              if (e.target.checked) {
                if (singlePrice !== "0") setPaidSingle(singlePrice || "299");
                if (couplePrice !== "0") setPaidCouple(couplePrice || "499");
                setSinglePrice("0");
                setCouplePrice("0");
              } else {
                setSinglePrice(paidSingle || "299");
                setCouplePrice(paidCouple || "499");
              }
            }}
            className="h-4 w-4 accent-green"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Single ₹</span>
            <input
              inputMode="numeric"
              value={singlePrice}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, "");
                setSinglePrice(next);
                if (next !== "0") setPaidSingle(next);
              }}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            />
            <button
              type="button"
              onClick={() => {
                if (singlePrice !== "0") setPaidSingle(singlePrice || "299");
                setSinglePrice("0");
              }}
              className="mt-1 text-[10px] font-extrabold text-green"
            >
              {singlePrice === "0" ? "Single is Free" : "Make single free"}
            </button>
          </label>
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Couple ₹</span>
            <input
              inputMode="numeric"
              value={couplePrice}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, "");
                setCouplePrice(next);
                if (next !== "0") setPaidCouple(next);
              }}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            />
            <button
              type="button"
              onClick={() => {
                if (couplePrice !== "0") setPaidCouple(couplePrice || "499");
                setCouplePrice("0");
              }}
              className="mt-1 text-[10px] font-extrabold text-green"
            >
              {couplePrice === "0" ? "Couple is Free" : "Make couple free"}
            </button>
          </label>
        </div>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Cover photo</span>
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
      </div>

      {msg ? <p className="text-sm font-bold text-pink">{msg}</p> : null}

      <div>
        <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted uppercase">
          Catalog · {events.length}
        </p>
        <ul className="mt-3 space-y-3">
          {events.map((e) => (
            <li key={e.id} className="rounded-2xl border border-line bg-bg-2 p-3">
              <div className="flex items-center gap-3">
                {e.flyerUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.flyerUrl} alt="" className="h-14 w-11 rounded-lg object-cover" />
                ) : (
                  <span
                    className="h-14 w-11 rounded-lg"
                    style={{ background: e.flyerGradient }}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-ink">{e.name}</p>
                  <p className="text-[10px] font-semibold text-muted">
                    {e.day} · {e.date} · {formatTicketPrice(e.singlePrice)} / {formatTicketPrice(e.couplePrice)}
                  </p>
                  <p
                    className={`mt-0.5 text-[10px] font-extrabold uppercase ${
                      e.live === false ? "text-orange" : "text-green"
                    }`}
                  >
                    {e.live === false ? "Off" : "Live"}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void toggleLive(e)}
                  className="rounded-full border border-line px-3 py-1.5 text-[11px] font-extrabold text-ink"
                >
                  {e.live === false ? "Turn live" : "Turn off"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(e.id)}
                  className="rounded-full border border-line px-3 py-1.5 text-[11px] font-extrabold text-ink"
                >
                  {editing === e.id ? "Close" : "Edit"}
                </button>
                <button
                  type="button"
                  onClick={() => void remove(e)}
                  className="rounded-full border border-red/40 px-3 py-1.5 text-[11px] font-extrabold text-red"
                >
                  Delete
                </button>
              </div>

              {editing === e.id ? (
                <form
                  className="mt-3 space-y-2 border-t border-line pt-3"
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    void saveEdit(e, ev.currentTarget);
                  }}
                >
                  <input
                    name="name"
                    defaultValue={e.name}
                    className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                    placeholder="Name"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      name="day"
                      defaultValue={e.day}
                      className="rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                      placeholder="Day"
                    />
                    <input
                      name="date"
                      defaultValue={e.date}
                      className="rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                      placeholder="Date"
                    />
                  </div>
                  <textarea
                    name="blurb"
                    defaultValue={e.blurb}
                    rows={2}
                    className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted uppercase">Single ₹</span>
                      <input
                        name="singlePrice"
                        defaultValue={e.singlePrice}
                        inputMode="numeric"
                        className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                        placeholder="0 for Free"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-muted uppercase">Couple ₹</span>
                      <input
                        name="couplePrice"
                        defaultValue={e.couplePrice}
                        inputMode="numeric"
                        className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink"
                        placeholder="0 for Free"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={(ev) => {
                      const form = ev.currentTarget.form;
                      if (!form) return;
                      const single = form.elements.namedItem("singlePrice");
                      const couple = form.elements.namedItem("couplePrice");
                      if (single instanceof HTMLInputElement) single.value = "0";
                      if (couple instanceof HTMLInputElement) couple.value = "0";
                    }}
                    className="w-full rounded-full border border-green/40 bg-green/10 px-3 py-2 text-[11px] font-extrabold text-green"
                  >
                    Set both tickets to Free
                  </button>

                  <div className="rounded-2xl border border-line bg-bg p-3">
                    <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
                      Cover photo
                    </p>
                    <div className="mt-2 flex items-start gap-3">
                      {editCoverPreview || e.flyerUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={editCoverPreview || e.flyerUrl || ""}
                          alt=""
                          className="h-28 w-20 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <span
                          className="h-28 w-20 shrink-0 rounded-xl"
                          style={{ background: e.flyerGradient }}
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="text-xs font-semibold text-muted">
                          {editCoverFile
                            ? `New · ${editCoverFile.name}`
                            : e.flyerUrl
                              ? "Current ticket cover"
                              : "No cover yet — upload one"}
                        </p>
                        <label className="inline-flex cursor-pointer items-center justify-center rounded-full border border-line bg-bg-2 px-3.5 py-2 text-[11px] font-extrabold text-ink">
                          {editCoverFile || e.flyerUrl ? "Change cover" : "Add cover"}
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(ev) => onPickEditCover(ev.target.files)}
                          />
                        </label>
                        {editCoverFile ? (
                          <button
                            type="button"
                            disabled={coverUploading || loading}
                            onClick={() => void saveCoverNow(e)}
                            className="block w-full rounded-full bg-orange px-3 py-2 text-[11px] font-extrabold text-black disabled:opacity-40"
                          >
                            {coverUploading ? "Uploading…" : "Upload cover now"}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || coverUploading}
                    className="w-full rounded-full bg-blue px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
                  >
                    Save changes
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
