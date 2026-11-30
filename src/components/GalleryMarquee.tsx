"use client";

import Image from "next/image";
import { galleryItemKind, type GalleryItem } from "@/lib/site-content";

/** Compact auto-scrolling gallery — fixed 13:9 frames (photo or video). */
export function GalleryMarquee({ items }: { items?: GalleryItem[] }) {
  const shots = items?.length ? items : [];
  const loop = shots.length ? [...shots, ...shots] : [];
  const remote = (url: string) => url.startsWith("http");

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
                  <video
                    src={shot.url}
                    className="absolute inset-0 h-full w-full bg-black object-contain"
                    muted
                    playsInline
                    autoPlay
                    loop
                    aria-label={shot.title}
                  />
                ) : remote(shot.url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shot.url}
                    alt={shot.title}
                    className="absolute inset-0 h-full w-full bg-black object-contain"
                  />
                ) : (
                  <Image
                    src={shot.url}
                    alt={shot.title}
                    fill
                    sizes="240px"
                    className="bg-black object-contain"
                  />
                )}
                <span className="absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-sm">
                  {shot.title}
                  {kind === "video" ? " · video" : ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
