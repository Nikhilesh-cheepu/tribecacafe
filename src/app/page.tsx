import type { Metadata } from "next";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–11:30 PM",
  description:
    "Cafe in Kompally — open daily 8 AM–11:30 PM. Breakfast 8–11 AM, student 10% off, parties & banquet tables. Book event tickets online.",
};

/** Instant shell — CMS (gallery/hero) loads client-side so first paint is not blocked. */
export default function Home() {
  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <CinematicHome />
    </main>
  );
}
