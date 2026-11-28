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
    `Event: ${opts.eventLabel}`,
    `Code: ${opts.code}`,
    ``,
    `Open & save your QR:`,
    opts.ticketPageUrl,
    ``,
    `Show this QR at entry. Seat team will scan it.`,
  ].join("\n");
}
