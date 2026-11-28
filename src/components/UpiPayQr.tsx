"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { brand } from "@/lib/brand";
import { buildUpiPayLink } from "@/lib/upi";

type Props = {
  amount: number;
  note: string;
};

export function UpiPayQr({ amount, note }: Props) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const upiLink = buildUpiPayLink({ amount, note });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const url = await QRCode.toDataURL(upiLink, {
        width: 360,
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
          dark: brand.pink,
          light: "#FFF8F0",
        },
      });
      if (!cancelled) setDataUrl(url);
    })();
    return () => {
      cancelled = true;
    };
  }, [upiLink]);

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-line bg-bg-2">
      <div className="bg-gradient-to-br from-pink/25 via-transparent to-orange/20 px-5 pt-5 pb-4 text-center">
        <p className="text-[11px] font-bold tracking-[0.22em] text-pink uppercase">
          Pay with UPI
        </p>
        <p className="font-display mt-1 text-2xl tracking-tight text-ink">₹{amount}</p>
        <p className="mt-1 text-xs font-semibold text-muted">
          Scan with PhonePe, GPay, or any UPI app
        </p>
      </div>

      <div className="flex flex-col items-center px-5 pb-5">
        <div className="rounded-2xl bg-[#FFF8F0] p-3 shadow-[0_0_0_1px_rgba(236,64,122,0.25)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dataUrl || brand.upi.qrImage}
            alt="UPI payment QR"
            width={260}
            height={260}
            className="h-[220px] w-[220px] md:h-[240px] md:w-[240px]"
          />
        </div>
        <p className="mt-3 text-center text-xs font-bold tracking-wide text-muted">
          {brand.upi.pn}
        </p>
        <p className="mt-0.5 text-center text-[11px] font-semibold text-muted/80">
          {brand.upi.pa}
        </p>

        <a
          href={upiLink}
          className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-pink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-orange hover:text-black"
        >
          Open UPI app
        </a>
      </div>
    </div>
  );
}
