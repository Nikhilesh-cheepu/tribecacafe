"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export function Nav() {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-5 pt-5 md:px-8"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="font-display text-sm tracking-[0.28em] text-ink uppercase">
          Tribeca Cafe
        </Link>
        <Link
          href="/#tickets"
          className="rounded-full border border-line bg-bg/40 px-4 py-2 text-xs tracking-[0.18em] text-ink uppercase backdrop-blur-md transition hover:border-brass/50 hover:text-brass-hot"
        >
          Tickets
        </Link>
      </div>
    </motion.header>
  );
}
