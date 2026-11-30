"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { galleryItemKind, type GalleryItem } from "@/lib/site-content";
import { LazyInView } from "./LazyMedia";

function GalleryVideo({ url }: { url: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!el) return;
        if (entry?.isIntersecting) {
          if (!el.src) el.src = url;
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "100px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [url]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      muted
      playsInline
      loop
      preload="none"
    />
  );
}

/** Compact auto-scrolling gallery — fixed 13:9 frames (photo or video). No titles. */
export function GalleryMarquee({ items }: { items?: GalleryItem[] }) {
  const shots = items?.length ? items : [];
  const loop = shots.length ? [...shots, ...shots] : [];
  const remote = (url: string) => url.startsWith("http");
  void shots; // titles intentionally unused — media only

  if (!shots.length) {
    return (
      <section id="gallery" className="overflow-hidden bg-black py-10 md:py-12">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">
            Gallery
          </h2>
          <p className="mt-2 text-sm font-semibold text-white/40">Photos coming soon.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="gallery" className="overflow-hidden bg-black py-10 md:py-12">
      <div className="mx-auto mb-4 max-w-6xl px-5 md:px-8">
        <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">Gallery</h2>
      </div>

      <LazyInView
        rootMargin="280px"
        placeholder={<div className="h-36 bg-black md:h-40" aria-hidden />}
      >
        <div className="relative">
          <div className="gallery-marquee flex w-max gap-3 pr-3">
            {loop.map((shot, i) => {
              const kind = galleryItemKind(shot);
              return (
                <div
                  key={`${shot.id}-${i}`}
                  className="relative aspect-[13/9] h-36 w-auto shrink-0 overflow-hidden rounded-2xl border border-white/10 md:h-40"
                >
                  {kind === "video" ? (
                    <GalleryVideo url={shot.url} />
                  ) : remote(shot.url) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shot.url}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={shot.url}
                      alt=""
                      fill
                      sizes="240px"
                      loading="lazy"
                      className="object-cover"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </LazyInView>
    </section>
  );
}
