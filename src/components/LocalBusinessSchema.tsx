"use client";

import { useEffect } from "react";

const LOCALO_SCHEMA_URL =
  "https://api.localo.com/api/structured_data/ZmjwQkA_BotCwni6iSWQ7AeIo8Xmjx2p0CNq2xasU1k/local_business";

/** Live LocalBusiness JSON-LD from Localo (updates without redeploy). */
export function LocalBusinessSchema() {
  useEffect(() => {
    let cancelled = false;
    const run = () => {
      void (async () => {
        try {
          const res = await fetch(LOCALO_SCHEMA_URL);
          if (!res.ok || cancelled) return;
          const data = await res.json();
          if (cancelled) return;
          const existing = document.getElementById("localo-local-business-schema");
          if (existing) existing.remove();
          const script = document.createElement("script");
          script.id = "localo-local-business-schema";
          script.type = "application/ld+json";
          script.textContent = JSON.stringify(data);
          document.head.appendChild(script);
        } catch {
          /* SEO helper — fail silent */
        }
      })();
    };
    // Don't compete with first paint / hero media.
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const id = ric(run);
    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(id as number);
      } else {
        window.clearTimeout(id as number);
      }
    };
  }, []);

  return null;
}
