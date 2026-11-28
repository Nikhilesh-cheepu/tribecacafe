"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { TICKETS, type TicketOptionId } from "@/lib/tickets";

export function TicketSection() {
  const [selected, setSelected] = useState<TicketOptionId>("weekend");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section id="tickets" ref={ref} className="relative scroll-mt-24 px-5 py-24 md:px-8 md:py-32">
      <motion.div
        style={{ y: bgY }}
        className="pointer-events-none absolute top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#d4b06a22,transparent_70%)] blur-2xl"
        aria-hidden
      />

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 max-w-2xl"
        >
          <p className="mb-3 text-xs tracking-[0.3em] text-brass uppercase">Weekend tickets</p>
          <h2 className="font-display kinetic-title text-[clamp(2.4rem,7vw,4.8rem)] text-ink">
            Pick your
            <br />
            <span className="text-brass">night</span>
          </h2>
          <p className="mt-5 max-w-md text-muted">
            One day ₹299. Both nights together ₹499. Pay with Cashfree after phone login.
          </p>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-3">
          {TICKETS.map((ticket, i) => {
            const active = selected === ticket.id;
            return (
              <motion.button
                key={ticket.id}
                type="button"
                onClick={() => setSelected(ticket.id)}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-5%" }}
                transition={{ delay: i * 0.08, duration: 0.65 }}
                whileHover={{ y: -4 }}
                className={`group relative overflow-hidden rounded-[1.6rem] border p-6 text-left transition ${
                  active
                    ? "ticket-glow border-brass/40 bg-bg-2"
                    : "border-line bg-bg-2/50 hover:border-brass/25"
                }`}
              >
                <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,#e85d3a22,transparent_70%)] opacity-0 transition group-hover:opacity-100" />
                <div className="relative">
                  <div className="mb-8 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs tracking-[0.22em] text-muted uppercase">{ticket.day}</p>
                      <h3 className="font-display mt-2 text-2xl tracking-tight text-ink md:text-3xl">
                        {ticket.name}
                      </h3>
                    </div>
                    <span
                      className={`mt-1 h-3 w-3 rounded-full ${active ? "bg-brass" : "bg-line"}`}
                      aria-hidden
                    />
                  </div>
                  <p className="mb-6 text-sm leading-relaxed text-muted">{ticket.blurb}</p>
                  <div className="flex items-end justify-between">
                    <p className="font-display text-3xl text-ink">
                      ₹{ticket.price}
                      <span className="ml-1 text-sm tracking-normal text-muted">/ person</span>
                    </p>
                    <p className="text-xs text-muted">{ticket.date}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-10 flex flex-col items-start justify-between gap-6 rounded-[1.6rem] border border-line bg-[linear-gradient(135deg,#14110e_0%,#0c0a08_100%)] p-6 md:flex-row md:items-center md:p-8"
        >
          <div>
            <p className="text-xs tracking-[0.25em] text-brass uppercase">Checkout</p>
            <p className="mt-2 text-lg text-ink">
              Selected:{" "}
              <span className="text-brass-hot">
                {TICKETS.find((t) => t.id === selected)?.name}
              </span>{" "}
              · ₹{TICKETS.find((t) => t.id === selected)?.price}
            </p>
          </div>
          <Link
            href={`/checkout?ticket=${selected}`}
            className="inline-flex rounded-full bg-ink px-7 py-3.5 text-sm font-medium tracking-wide text-bg transition hover:bg-brass"
          >
            Continue to pay
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
