import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–11:30 PM",
  description:
    "Cafe in Kompally — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student 10% off, parties & banquet tables. Book event tickets online.",
};

async function HomeBody() {
  await connection();
  const content = await getSiteContent();
  return <CinematicHome initialContent={content} />;
}

/** Home cover + gallery come from admin CMS (Blob). */
export default function Home() {
  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <Suspense fallback={<div className="min-h-[62svh] bg-black" aria-hidden />}>
        <HomeBody />
      </Suspense>
    </main>
  );
}
