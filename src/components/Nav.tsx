"use client";

import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { isAdminUser } from "@/lib/admin";
import { brand } from "@/lib/brand";

function AuthControls() {
  const { user } = useUser();
  const admin = isAdminUser(user);

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-ink"
          >
            Login
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link
          href="/my-tickets"
          className="rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide text-muted transition hover:text-ink"
        >
          My tickets
        </Link>
        {admin ? (
          <Link
            href="/admin"
            className="rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide text-orange transition hover:text-ink"
          >
            Admin
          </Link>
        ) : null}
        <UserButton
          appearance={{
            elements: { avatarBox: "h-8 w-8" },
          }}
        >
          <UserButton.MenuItems>
            <UserButton.Link
              label="My tickets"
              href="/my-tickets"
              labelIcon={<span aria-hidden>■</span>}
            />
            {admin ? (
              <UserButton.Link
                label="Admin scan"
                href="/admin"
                labelIcon={<span aria-hidden>■</span>}
              />
            ) : null}
          </UserButton.MenuItems>
        </UserButton>
      </Show>
    </>
  );
}

function NavInner() {
  const path = usePathname();
  const onTickets = path.startsWith("/tickets") || path.startsWith("/checkout");

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-6"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between rounded-full border border-line bg-bg-2/90 px-3 py-2 shadow-[var(--shadow)] backdrop-blur-md md:max-w-xl">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={brand.logoWhite}
            alt="Tribeca Cafe"
            width={36}
            height={52}
            className="h-9 w-auto"
            priority
          />
          <span className="font-display hidden text-sm tracking-wide text-ink sm:inline">
            Tribeca Cafe
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/tickets"
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition ${
              onTickets
                ? "bg-pink text-white"
                : "bg-green/20 text-green hover:bg-green hover:text-black"
            }`}
          >
            Tickets
          </Link>
          <AuthControls />
        </div>
      </div>
    </motion.header>
  );
}

export function Nav() {
  return (
    <Suspense fallback={<div className="h-16" />}>
      <NavInner />
    </Suspense>
  );
}
