"use client";

import Image from "next/image";
import type { GalleryItem } from "@/lib/site-content";

const fallback: GalleryItem[] = [
  { id: "g1", url: "/media/gallery-1.jpg", title: "Breakfast" },
  { id: "g2", url: "/media/gallery-2.jpg", title: "Nights" },
  { id: "g3", url: "/media/gallery-3.jpg", title: "Live" },
  { id: "g4", url: "/media/gallery-4.jpg", title: "Banquet" },
];

/** Compact auto-scrolling gallery strip. */
export function GalleryMarquee({ items }: { items?: GalleryItem[] }) {
  const shots = items?.length ? items : fallback;
  const loop = [...shots, ...shots];
  const remote = (url: string) => url.startsWith("http");

  return (
    <section id="gallery" className="overflow-hidden bg-black py-10 md:py-12">
      <div className="mx-auto mb-4 max-w-6xl px-5 md:px-8">
        <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">Gallery</h2>
      </div>

      <div className="relative">
        <div className="gallery-marquee flex w-max gap-3 pr-3">
          {loop.map((shot, i) => (
            <div
              key={`${shot.id}-${i}`}
              className="relative h-36 w-52 shrink-0 overflow-hidden rounded-2xl border border-white/10 md:h-40 md:w-60"
            >
              {remote(shot.url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shot.url} alt={shot.title} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <Image
                  src={shot.url}
                  alt={shot.title}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              )}
              <span className="absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-sm">
                {shot.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
