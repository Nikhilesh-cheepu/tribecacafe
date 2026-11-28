import { Nav } from "@/components/Nav";
import { TicketsHub } from "@/components/TicketsHub";

export const metadata = {
  title: "Tickets · Tribeca Cafe",
  description: "Book nights, see upcoming QRs, and past tickets — pay at the venue.",
};

export default function TicketsPage() {
  return (
    <main className="relative h-[100svh] overflow-hidden bg-bg">
      <Nav />
      <TicketsHub />
    </main>
  );
}
