import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Nav } from "@/components/Nav";

export default function SignUpPage() {
  return (
    <main className="min-h-[100svh] bg-bg">
      <Nav />
      <div className="flex min-h-[100svh] flex-col items-center justify-center px-4 pt-24 pb-10">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <SignUp />
        </Suspense>
        <Link
          href="/"
          className="mt-8 text-sm font-bold text-muted transition hover:text-ink"
        >
          ← Back home
        </Link>
      </div>
    </main>
  );
}
