import type { Metadata } from "next";
import { Suspense } from "react";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";
import { getSiteContent } from "@/lib/site-content";

/** Always read latest CMS content from Blob — never ship stale gallery/hero. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–11:30 PM",
  description:
    "Cafe in Kompally — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student 10% off, parties & banquet tables. Book event tickets online.",
};

export default async function Home() {
  const content = await getSiteContent();

  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <Suspense fallback={<div className="min-h-[100svh] bg-black" />}>
        <CinematicHome initialContent={content} />
      </Suspense>
    </main>
  );
}
