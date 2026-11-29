import type { Metadata } from "next";
import { Suspense } from "react";
import { CinematicHome } from "@/components/CinematicHome";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Tribeca Cafe · Kompally | Open 8 AM–12 AM",
  description:
    "Cafe in Kompally — open daily 8 AM–12 AM. Breakfast 8–11 AM, student 10% off, weekend live music, parties & banquet tables. Book event tickets online.",
};

export default function Home() {
  return (
    <main className="relative min-h-[100svh] bg-black">
      <Nav />
      <Suspense fallback={<div className="min-h-[100svh] bg-black" />}>
        <CinematicHome />
      </Suspense>
    </main>
  );
}
