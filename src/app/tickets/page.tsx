import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { TicketsHub } from "@/components/TicketsHub";
import { ticketsShareMetadata } from "@/lib/event-og";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  return ticketsShareMetadata(sp.event);
}

export default function TicketsPage() {
  return (
    <main className="relative h-[100svh] overflow-hidden bg-bg">
      <Nav />
      <TicketsHub />
    </main>
  );
}
