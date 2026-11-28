import { Nav } from "@/components/Nav";
import { TicketsSwipe } from "@/components/TicketsSwipe";

export const metadata = {
  title: "Tickets · Tribeca Cafe",
  description: "Folk Night & Sundowner tickets — swipe, book, add both nights.",
};

export default function TicketsPage() {
  return (
    <main className="relative min-h-[100svh] bg-bg">
      <Nav />
      <TicketsSwipe />
    </main>
  );
}
