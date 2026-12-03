/** Build a wa.me link so guest can save the QR message to themselves. */
export function selfSaveWhatsAppLink(whatsapp: string, message: string) {
  const digits = whatsapp.replace(/\D/g, "");
  const phone = digits.startsWith("91") ? digits : `91${digits.slice(-10)}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function ticketWhatsAppMessage(opts: {
  name: string;
  code: string;
  eventLabel: string;
  ticketPageUrl: string;
}) {
  return [
    `Tribeca Cafe · your ticket`,
    ``,
    `Hi ${opts.name},`,
    ``,
    `Event: ${opts.eventLabel}`,
    `Code: ${opts.code}`,
    ``,
    `Open & save your QR:`,
    opts.ticketPageUrl,
    ``,
    `Show this QR at entry. Seat team will scan it.`,
  ].join("\n");
}

/** Nudge unpaid venue-hold guests to pay online. */
export function venuePaymentWhatsAppMessage(opts: {
  eventLabel: string;
  amountRupees: number;
  payUrl: string;
  ticketPageUrl?: string | null;
}) {
  const lines = [
    `Tribeca Cafe · payment pending`,
    ``,
    `Event: ${opts.eventLabel}`,
    `Amount: ₹${opts.amountRupees}`,
    ``,
    `Pay online here:`,
    opts.payUrl,
  ];
  if (opts.ticketPageUrl) {
    lines.push(``, `Your ticket (after payment):`, opts.ticketPageUrl);
  }
  lines.push(``, `See you at Tribeca Cafe, Kompally.`);
  return lines.join("\n");
}
