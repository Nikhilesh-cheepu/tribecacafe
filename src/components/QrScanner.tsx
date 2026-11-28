"use client";

import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";
import { parseTicketCodeFromScan } from "@/lib/admin";

type Props = {
  onScan: (code: string) => void;
  active?: boolean;
};

export function QrScanner({ onScan, active = true }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastRef = useRef("");

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const id = "tribeca-qr-reader";

    async function start() {
      try {
        const scanner = new Html5Qrcode(id);
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decoded) => {
            const code = parseTicketCodeFromScan(decoded);
            if (!code || code === lastRef.current) return;
            lastRef.current = code;
            onScan(code);
          },
          () => undefined,
        );
        if (!cancelled) setRunning(true);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "Camera unavailable — use code entry below",
          );
        }
      }
    }

    void start();

    return () => {
      cancelled = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s?.isScanning) {
        void s.stop().catch(() => undefined);
      }
    };
  }, [active, onScan]);

  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-line bg-bg-2">
      <div id="tribeca-qr-reader" className="min-h-[240px] w-full overflow-hidden" />
      {running ? (
        <p className="px-3 py-2 text-center text-xs font-semibold text-green">
          Scanner on · point at ticket QR
        </p>
      ) : null}
      {error ? (
        <p className="px-3 py-2 text-center text-xs font-semibold text-orange">{error}</p>
      ) : null}
    </div>
  );
}
