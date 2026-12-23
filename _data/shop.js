// Your shop. Change these lines first.
export default {
  whatsapp: "",              // your number: country code first, digits only. Until then WhatsApp asks whom to send to
  currency: "EGP",           // EGP, SAR, AED, KWD, USD...
  url: (process.env.SITE_URL || "https://example.com").replace(/\/$/, ""),
  languages: ["ar", "en"],   // the first one lives at /, the others at /en/ and so on
  delivery: { price: 60, freeFrom: 900 }, // null when you agree on it in the chat
  // A line above every page. The demo uses it.
  notice: process.env.SITE_NOTICE ? JSON.parse(process.env.SITE_NOTICE) : null,
};
