import { Nav } from "@/components/Nav";
import { TicketsHub } from "@/components/TicketsHub";

export const metadata = {
  title: "Tickets · Tribeca Cafe",
  description: "Book nights, see upcoming QRs, and past tickets — pay at the venue.",
};

export default function TicketsPage() {
  return (
    <main className="relative min-h-[100svh] bg-bg">
      <Nav />
      <TicketsHub />
    </main>
  );
}
