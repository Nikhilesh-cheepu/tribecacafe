import { EventsPulse } from "@/components/EventsPulse";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { TicketSection } from "@/components/TicketSection";

export default function Home() {
  return (
    <main className="relative flex-1">
      <Nav />
      <Hero />
      <EventsPulse />
      <TicketSection />
      <footer className="border-t border-line px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p className="font-display tracking-[0.2em] text-ink uppercase">Tribeca Cafe</p>
          <p>Folk Night · Sundowner · Dec 5–6</p>
        </div>
      </footer>
    </main>
  );
}
