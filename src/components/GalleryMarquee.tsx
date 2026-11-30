"use client";

import Image from "next/image";

const shots = [
  { src: "/media/gallery-1.jpg", title: "Breakfast" },
  { src: "/media/gallery-2.jpg", title: "Nights" },
  { src: "/media/gallery-3.jpg", title: "Live" },
  { src: "/media/gallery-4.jpg", title: "Banquet" },
] as const;

/** Compact auto-scrolling gallery strip. */
export function GalleryMarquee() {
  const loop = [...shots, ...shots];

  return (
    <section id="gallery" className="overflow-hidden bg-black py-10 md:py-12">
      <div className="mx-auto mb-4 max-w-6xl px-5 md:px-8">
        <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">Gallery</h2>
      </div>

      <div className="relative">
        <div className="gallery-marquee flex w-max gap-3 pr-3">
          {loop.map((shot, i) => (
            <div
              key={`${shot.title}-${i}`}
              className="relative h-36 w-52 shrink-0 overflow-hidden rounded-2xl border border-white/10 md:h-40 md:w-60"
            >
              <Image
                src={shot.src}
                alt={shot.title}
                fill
                sizes="240px"
                className="object-cover"
              />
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
