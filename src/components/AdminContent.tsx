"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useState } from "react";
import {
  defaultSiteContent,
  galleryItemKind,
  type GalleryItem,
  type SiteContent,
} from "@/lib/site-content";

export function AdminContent() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent());
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/content");
      const data = await res.json();
      if (res.ok && data.content) setContent(data.content);
    })();
  }, []);

  async function save(next?: SiteContent) {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next || content),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setContent(data.content);
      setMsg("Content saved");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function uploadFile(file: File, folder: string) {
    const form = new FormData();
    form.set("file", file);
    form.set("folder", folder);
    const res = await fetch("/api/admin/media/upload", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return { url: data.url as string, contentType: String(data.contentType || file.type) };
  }

  /** Direct browser → Vercel Blob (fast, no serverless 4.5MB limit). */
  async function uploadCoverDirect(file: File) {
    const safe = file.name.replace(/[^\w.-]+/g, "_");
    const pathname = `site/cover/${Date.now()}-${safe}`;
    setUploadPct(0);
    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: "/api/admin/blob-upload",
      multipart: true,
      contentType: file.type || undefined,
      onUploadProgress: ({ percentage }) => setUploadPct(Math.round(percentage)),
    });
    return { url: blob.url, contentType: file.type || "application/octet-stream" };
  }

  async function onCoverFile(file: File | null) {
    if (!file) return;
    setLoading(true);
    setMsg(null);
    setUploadPct(0);
    try {
      const { url, contentType } = await uploadCoverDirect(file);
      const next: SiteContent = {
        ...content,
        coverUrl: url,
        coverType: contentType.startsWith("video/") ? "video" : "image",
      };
      setContent(next);
      await save(next);
      setMsg("Cover uploaded");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed");
      setLoading(false);
    } finally {
      setUploadPct(null);
    }
  }

  async function batchUploadGallery(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    setLoading(true);
    setMsg(null);
    try {
      const added: GalleryItem[] = [];
      const list = Array.from(files);
      for (let i = 0; i < list.length; i++) {
        const file = list[i]!;
        const { url, contentType } = await uploadFile(file, "site/gallery");
        added.push({
          id: `g-${Date.now()}-${i}`,
          url,
          title: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Media",
          kind: contentType.startsWith("video/") ? "video" : "image",
        });
      }
      const next = { ...content, gallery: [...content.gallery, ...added] };
      setContent(next);
      await save(next);
      setMsg(`Added ${added.length} to gallery`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed");
      setLoading(false);
    }
  }

  function updateGalleryTitle(id: string, title: string) {
    setContent((c) => ({
      ...c,
      gallery: c.gallery.map((g) => (g.id === id ? { ...g, title } : g)),
    }));
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selected.size === content.gallery.length) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(content.gallery.map((g) => g.id)));
  }

  async function batchDeleteSelected() {
    if (!selected.size) return;
    if (!confirm(`Delete ${selected.size} gallery item(s)?`)) return;
    const next = {
      ...content,
      gallery: content.gallery.filter((g) => !selected.has(g.id)),
    };
    setContent(next);
    setSelected(new Set());
    await save(next);
  }

  async function removeGallery(id: string) {
    const next = { ...content, gallery: content.gallery.filter((g) => g.id !== id) };
    setContent(next);
    setSelected((prev) => {
      const n = new Set(prev);
      n.delete(id);
      return n;
    });
    await save(next);
  }

  return (
    <div className="mt-8 space-y-5">
      <div>
        <p className="text-[11px] font-bold tracking-[0.22em] text-orange uppercase">Content</p>
        <h2 className="font-display mt-1 text-2xl text-ink">Edit home</h2>
        <p className="mt-1 text-sm font-semibold text-muted">
          Hero text, hours, cover media, gallery.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <p className="text-[10px] font-extrabold text-muted uppercase">Hero</p>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Title</span>
          <input
            value={content.heroTitle}
            onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-orange"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Subtitle</span>
          <input
            value={content.heroSubtitle}
            onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-orange"
          />
        </label>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <p className="text-[10px] font-extrabold text-muted uppercase">Timing</p>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Hours label</span>
          <input
            value={content.hoursLabel}
            onChange={(e) => setContent({ ...content, hoursLabel: e.target.value })}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-muted uppercase">Open hours</span>
          <input
            value={content.hoursOpen}
            onChange={(e) => setContent({ ...content, hoursOpen: e.target.value })}
            className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink"
            placeholder="8 AM – 11:30 PM"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Breakfast</span>
            <input
              value={content.breakfastHours}
              onChange={(e) => setContent({ ...content, breakfastHours: e.target.value })}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-bold text-muted uppercase">Students</span>
            <input
              value={content.studentsOffer}
              onChange={(e) => setContent({ ...content, studentsOffer: e.target.value })}
              className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-sm text-ink"
            />
          </label>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <p className="text-[10px] font-extrabold text-muted uppercase">Home cover</p>
        <p className="text-xs font-semibold text-muted">
          Upload any size image/video — goes straight to Blob (fast, no size limit).
        </p>
        {content.coverUrl ? (
          content.coverType === "video" ? (
            <video
              src={content.coverUrl}
              className="mt-1 h-28 w-full rounded-xl object-cover"
              muted
              playsInline
              autoPlay
              loop
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.coverUrl}
              alt=""
              className="mt-1 h-28 w-full rounded-xl object-cover"
            />
          )
        ) : null}
        <input
          value={content.coverUrl}
          onChange={(e) => setContent({ ...content, coverUrl: e.target.value })}
          className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-xs text-ink"
          placeholder="https://….blob.vercel-storage.com/…"
        />
        <input
          type="file"
          accept="image/*,video/*"
          disabled={loading}
          onChange={(e) => void onCoverFile(e.target.files?.[0] || null)}
          className="block w-full text-xs text-muted"
        />
        {uploadPct != null ? (
          <p className="text-xs font-bold text-green">Uploading… {uploadPct}%</p>
        ) : null}
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-extrabold text-muted uppercase">
            Gallery · {content.gallery.length}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="rounded-full border border-line px-3 py-1.5 text-[11px] font-extrabold text-ink"
            >
              {selected.size === content.gallery.length && content.gallery.length
                ? "Clear select"
                : "Select all"}
            </button>
            <button
              type="button"
              disabled={!selected.size || loading}
              onClick={() => void batchDeleteSelected()}
              className="rounded-full border border-red/40 px-3 py-1.5 text-[11px] font-extrabold text-red disabled:opacity-40"
            >
              Delete selected ({selected.size})
            </button>
            <label className="cursor-pointer rounded-full bg-pink px-3 py-1.5 text-[11px] font-extrabold text-white">
              Batch upload
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  void batchUploadGallery(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>
        <p className="text-[11px] font-semibold text-muted">
          Photos or videos · same 13:9 frames on home. Prefer under ~4.5MB each for gallery batch (hero cover has no size limit).
        </p>

        <div className="grid grid-cols-2 gap-2">
          {content.gallery.map((g) => {
            const kind = galleryItemKind(g);
            const on = selected.has(g.id);
            return (
              <div
                key={g.id}
                className={`overflow-hidden rounded-xl border ${
                  on ? "border-pink" : "border-line"
                } bg-bg`}
              >
                <button
                  type="button"
                  onClick={() => toggleSelect(g.id)}
                  className="relative block aspect-[13/9] w-full bg-black"
                >
                  {kind === "video" ? (
                    <video
                      src={g.url}
                      className="absolute inset-0 h-full w-full object-contain"
                      muted
                      playsInline
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={g.url}
                      alt=""
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  )}
                  <span className="absolute top-1.5 left-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-extrabold text-white">
                    {on ? "✓" : kind}
                  </span>
                </button>
                <div className="flex items-center gap-1 p-1.5">
                  <input
                    value={g.title}
                    onChange={(e) => updateGalleryTitle(g.id, e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-line bg-bg-2 px-2 py-1 text-[11px] text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => void removeGallery(g.id)}
                    className="rounded-full px-2 py-1 text-[10px] font-extrabold text-red"
                  >
                    Del
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={() => void save()}
        className="w-full rounded-full bg-orange px-4 py-3 text-sm font-extrabold text-black disabled:opacity-40"
      >
        {loading ? "Saving…" : "Save all content"}
      </button>
      {msg ? <p className="text-sm font-bold text-pink">{msg}</p> : null}
    </div>
  );
}
