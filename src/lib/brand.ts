/** Tribeca Cafe logo palette + public contact + visit facts (SEO) */
export const brand = {
  bg: "#000000",
  bgElevated: "#0c0c0c",
  ink: "#ffffff",
  muted: "#9a9a9a",
  line: "rgba(255,255,255,0.12)",
  green: "#7CB342",
  pink: "#EC407A",
  blue: "#42A5F5",
  orange: "#FFA726",
  red: "#EF5350",
  logoWhite: "/brand/logo-white.png",
  logoBlack: "/brand/logo-black.png",
  /** Oval mark only (text cropped) — pair with small TRIBECA label in UI */
  logoMarkWhite: "/brand/logo-mark-white.png",
  logoMarkBlack: "/brand/logo-mark-black.png",
  name: "Tribeca Cafe",
  shortPlace: "Kompally, Hyderabad",
  address:
    "1st Floor, Ruby Block, Medchal Road, Sri Ganesh Nagar, Kompally, Hyderabad 500100",
  /** Public cafe line (Zomato / Google) — bookings, tables, general */
  phone: "8978634613",
  phoneDisplay: "8978 634 613",
  phoneTel: "tel:+918978634613",
  whatsappUrl: "https://wa.me/918978634613",
  /** Site / payment / ticket glitches — technical support */
  supportPhone: "7013884485",
  supportPhoneDisplay: "7013 884 485",
  supportPhoneTel: "tel:+917013884485",
  supportWhatsappUrl: "https://wa.me/917013884485",
  instagramUrl: "https://www.instagram.com/cafe_tribeca_kompally",
  instagramHandle: "@cafe_tribeca_kompally",
  /** Google Business Profile share link (reviews / profile — not Maps directions). */
  googleProfileUrl: "https://share.google/ELmDxDhFYILdHPpkD",
  /** @deprecated use googleProfileUrl — kept so older imports keep working */
  mapsUrl: "https://share.google/ELmDxDhFYILdHPpkD",
  /** Google Maps directions / place search from address */
  mapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Tribeca+Cafe+1st+Floor+Ruby+Block+Medchal+Road+Sri+Ganesh+Nagar+Kompally+Hyderabad+500100",
  zomatoUrl: "https://www.zomato.com/hyderabad/tribeca-cafe-kompally",
  swiggyUrl:
    "https://www.swiggy.com/restaurants/hyderabad/kompally/tribeca-cafe-1393947/dineout",
  /** Approximate pin for Kompally Ruby Block / Medchal Road */
  geo: { lat: 17.5445, lng: 78.4899 },
  /** Open every day */
  hours: {
    open: "8:00 AM",
    close: "11:30 PM",
    label: "Open daily · 8 AM – 11:30 PM",
    days: "Monday – Sunday",
  },
  breakfast: {
    from: "8:00 AM",
    to: "11:00 AM",
    label: "Breakfast · 8 AM – 11 AM",
  },
  studentOffer: "Students with a valid student ID get 10% off",
  liveMusic: "Live music every weekend",
  parties: "We undertake parties — birthdays, celebrations, and private tables",
  banquet:
    "Banquet seating & private party setups available — book a banquet table for your group",
  /** PhonePe / UPI collect QR (from merchant QR) */
  upi: {
    pa: "nikhileshcheepu@ybl",
    pn: "CHEEPU NIKHILESH",
    qrImage: "/payments/upi-qr.png",
  },
} as const;
