"use client";

import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { isAdminUser } from "@/lib/admin";
import { brand } from "@/lib/brand";

function backFor(path: string): { href: string; label: string } | null {
  if (path === "/") return null;
  if (path.startsWith("/checkout")) return { href: "/tickets", label: "Tickets" };
  if (path.startsWith("/ticket/")) return { href: "/tickets?tab=mine", label: "Tickets" };
  if (path.startsWith("/my-tickets")) return { href: "/tickets", label: "Tickets" };
  if (path.startsWith("/visit")) return { href: "/", label: "Home" };
  return { href: "/", label: "Home" };
}

function AuthControls({ cinema }: { cinema?: boolean }) {
  const { user } = useUser();
  const admin = isAdminUser(user);

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className={
              cinema
                ? "px-2 py-1.5 text-[11px] font-bold tracking-[0.14em] text-white/70 uppercase transition hover:text-white"
                : "rounded-full border border-line px-3 py-1.5 text-xs font-bold text-ink"
            }
          >
            Login
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        {admin ? (
          <Link
            href="/admin"
            className={
              cinema
                ? "px-2 py-1.5 text-[11px] font-bold tracking-[0.14em] text-cinema-yellow uppercase"
                : "rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide text-orange transition hover:text-ink"
            }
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
              label="Tickets"
              href="/tickets"
              labelIcon={<span aria-hidden>■</span>}
            />
            <UserButton.Link
              label="Settings"
              href="/account"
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
  const back = backFor(path);
  const cinema = path === "/";
  const onTickets =
    path.startsWith("/tickets") ||
    path.startsWith("/checkout") ||
    path.startsWith("/my-tickets") ||
    path.startsWith("/ticket");

  if (cinema) {
    return (
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-40"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src={brand.logoWhite}
              alt="Tribeca Cafe"
              width={32}
              height={46}
              className="h-8 w-auto"
              priority
            />
            <span className="font-cinema text-lg tracking-[0.12em] text-white">TRIBECA</span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {[
              { href: "/#about", label: "About" },
              { href: "/#gallery", label: "Gallery" },
              { href: "/visit", label: "Visit" },
              { href: "/#tickets", label: "Events" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[11px] font-bold tracking-[0.2em] text-white/70 uppercase transition hover:text-cinema-yellow"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/tickets"
              className="border border-white px-4 py-2 text-[11px] font-extrabold tracking-[0.16em] text-white uppercase transition hover:bg-white hover:text-black"
            >
              Get Tickets
            </Link>
            <AuthControls cinema />
          </div>
        </div>
      </motion.header>
    );
  }

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-6"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between rounded-full border border-line bg-bg-2/90 px-3 py-2 shadow-[var(--shadow)] backdrop-blur-md md:max-w-xl">
        <div className="flex min-w-0 items-center gap-1.5">
          {back ? (
            <Link
              href={back.href}
              aria-label={`Back to ${back.label}`}
              className="flex h-8 shrink-0 items-center rounded-full px-2 text-xs font-extrabold text-muted transition hover:bg-line hover:text-ink"
            >
              ← {back.label}
            </Link>
          ) : null}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={brand.logoWhite}
              alt="Tribeca Cafe"
              width={36}
              height={52}
              className="h-9 w-auto"
              priority
            />
            {!back ? (
              <span className="font-display hidden text-sm tracking-wide text-ink sm:inline">
                Tribeca Cafe
              </span>
            ) : null}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/tickets"
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition ${
              onTickets
                ? "bg-green text-black"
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
