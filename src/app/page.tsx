import { Suspense } from "react";
import { Nav } from "@/components/Nav";
import { WelcomeKinetic } from "@/components/WelcomeKinetic";

export default function Home() {
  return (
    <main className="relative min-h-[100svh]">
      <Nav />
      <Suspense fallback={<div className="min-h-[100svh] bg-bg" />}>
        <WelcomeKinetic />
      </Suspense>
    </main>
  );
}
