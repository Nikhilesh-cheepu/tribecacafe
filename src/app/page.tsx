import { Nav } from "@/components/Nav";
import { WelcomeKinetic } from "@/components/WelcomeKinetic";

export default function Home() {
  return (
    <main className="relative min-h-[100svh]">
      <Nav />
      <WelcomeKinetic />
    </main>
  );
}
