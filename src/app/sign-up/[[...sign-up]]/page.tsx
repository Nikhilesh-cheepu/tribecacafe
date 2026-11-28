import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-bg px-4">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <SignUp />
      </Suspense>
    </main>
  );
}
