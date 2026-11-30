"use client";

import { useEffect, useState } from "react";
import {
  defaultSiteContent,
  type GalleryItem,
  type SiteContent,
} from "@/lib/site-content";

export function AdminContent() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent());
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    return data.url as string;
  }

  async function onCoverFile(file: File | null) {
    if (!file) return;
    setLoading(true);
    setMsg(null);
    try {
      const url = await uploadFile(file, "site/cover");
      const next: SiteContent = {
        ...content,
        coverUrl: url,
        coverType: file.type.startsWith("video/") ? "video" : "image",
      };
      setContent(next);
      await save(next);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Upload failed");
      setLoading(false);
    }
  }

  async function addGalleryPhoto(file: File | null) {
    if (!file) return;
    setLoading(true);
    setMsg(null);
    try {
      const url = await uploadFile(file, "site/gallery");
      const item: GalleryItem = {
        id: `g-${Date.now()}`,
        url,
        title: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Photo",
      };
      const next = { ...content, gallery: [...content.gallery, item] };
      setContent(next);
      await save(next);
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

  async function removeGallery(id: string) {
    const next = { ...content, gallery: content.gallery.filter((g) => g.id !== id) };
    setContent(next);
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
          Upload image/video under 4.5MB, or paste a Vercel Blob URL for larger videos.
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
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              setContent({
                ...content,
                coverType: content.coverType === "video" ? "image" : "video",
              })
            }
            className="rounded-full border border-line px-3 py-1.5 text-[11px] font-extrabold text-ink"
          >
            Type: {content.coverType}
          </button>
        </div>
        <input
          value={content.coverUrl}
          onChange={(e) => setContent({ ...content, coverUrl: e.target.value })}
          className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-xs text-ink"
          placeholder="https://….blob.vercel-storage.com/…"
        />
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => void onCoverFile(e.target.files?.[0] || null)}
          className="block w-full text-xs text-muted"
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-bg-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-extrabold text-muted uppercase">
            Gallery · {content.gallery.length}
          </p>
          <label className="cursor-pointer rounded-full bg-pink px-3 py-1.5 text-[11px] font-extrabold text-white">
            Add photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void addGalleryPhoto(e.target.files?.[0] || null)}
            />
          </label>
        </div>
        <ul className="space-y-2">
          {content.gallery.map((g) => (
            <li key={g.id} className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.url} alt="" className="h-12 w-16 rounded-lg object-cover" />
              <input
                value={g.title}
                onChange={(e) => updateGalleryTitle(g.id, e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-2 py-2 text-xs text-ink"
              />
              <button
                type="button"
                onClick={() => void removeGallery(g.id)}
                className="rounded-full px-2 py-1 text-[11px] font-extrabold text-red"
              >
                Del
              </button>
            </li>
          ))}
        </ul>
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
