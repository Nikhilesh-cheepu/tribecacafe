import type { Metadata } from "next";
import { LoyaltyDigital } from "@/components/LoyaltyDigital";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Loyalty · Tribeca Cafe Kompally",
  description: "Check in on every visit — every 3rd visit gets ₹500 off at Tribeca Cafe, Kompally.",
  alternates: { canonical: "https://cafetribeca.in/loyalty" },
  robots: { index: false },
};

export default function LoyaltyPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="mx-auto max-w-md px-4 pt-24 pb-16">
        <LoyaltyDigital />
      </div>
    </main>
  );
}
