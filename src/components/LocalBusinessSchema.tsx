"use client";

import { useEffect } from "react";

const LOCALO_SCHEMA_URL =
  "https://api.localo.com/api/structured_data/ZmjwQkA_BotCwni6iSWQ7AeIo8Xmjx2p0CNq2xasU1k/local_business";

/** Live LocalBusiness JSON-LD from Localo (updates without redeploy). */
export function LocalBusinessSchema() {
  useEffect(() => {
    let cancelled = false;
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
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
