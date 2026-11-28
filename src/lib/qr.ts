import QRCode from "qrcode";

export async function makeTicketQrDataUrl(payload: string) {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 512,
    color: { dark: "#000000", light: "#ffffff" },
  });
}

export function ticketVerifyUrl(code: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/admin?code=${encodeURIComponent(code)}`;
}

export function buildTicketCode() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TC-${part()}${part()}`;
}
