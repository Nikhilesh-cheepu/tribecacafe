import type { Metadata } from "next";
import { connection } from "next/server";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–11:30 PM",
  description:
    "Cafe in Kompally — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student 10% off, parties & banquet tables. Book event tickets online.",
};

/** Home cover + gallery come from admin CMS (Blob). */
export default async function Home() {
  await connection();
  const content = await getSiteContent();
  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <CinematicHome initialContent={content} />
    </main>
  );
}
