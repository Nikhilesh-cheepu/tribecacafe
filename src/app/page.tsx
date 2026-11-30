import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–11:30 PM",
  description:
    "Cafe in Kompally — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student 10% off, parties & banquet tables. Book event tickets online.",
};

async function HomeContent() {
  // Request-time CMS read — never bake stale gallery/hero into the static shell.
  await connection();
  const content = await getSiteContent();
  return <CinematicHome initialContent={content} />;
}

export default function Home() {
  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <Suspense fallback={<div className="min-h-[62svh] bg-black md:min-h-[70svh]" />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
