// Used by the pages while they are built and by the basket in the browser.
const LOCALE = { ar: "ar-EG-u-nu-latn", en: "en-GB" };

/** EGP 45, KWD 1.250, 45 ج.م.: Intl knows how many decimals a currency has. Whole prices are written without them. */
export function money(value, currency, lang) {
  return new Intl.NumberFormat(LOCALE[lang], {
    style: "currency",
    currency,
    currencyDisplay: lang === "ar" ? "symbol" : "code",
    trailingZeroDisplay: "stripIfInteger",
  }).format(value).replace(/\u00a0/g, " ").replace(/\u200f/g, "");
}

/** 250 g, 1 kg */
export function weight(grams, lang) {
  const kilos = grams >= 1000;
  return new Intl.NumberFormat(LOCALE[lang], { style: "unit", unit: kilos ? "kilogram" : "gram", unitDisplay: lang === "ar" ? "long" : "short" })
    .format(kilos ? grams / 1000 : grams).replace(/\u00a0/g, " ");
}

/** What the lines of a basket cost, with the delivery. */
export function sums(lines, delivery) {
  const goods = lines.reduce((sum, line) => sum + line.price * line.count, 0);
  const carriage = !delivery || lines.length === 0 ? null : delivery.freeFrom && goods >= delivery.freeFrom ? 0 : delivery.price;
  return { goods, carriage, total: goods + (carriage ?? 0) };
}

/** The message a customer sends: one line for each product, then the sum, then who and where. */
export function message(lines, { words, currency, lang, delivery, name, area }) {
  const { carriage, total } = sums(lines, delivery);
  const out = [words.hello, ""];
  const comma = lang === "ar" ? "،" : ",";
  for (const line of lines) out.push(`• ${line.name}${comma} ${weight(line.grams, lang)} × ${line.count}: ${money(line.price * line.count, currency, lang)}`);
  out.push("");
  if (carriage) out.push(`${words.delivery}: ${money(carriage, currency, lang)}`);
  out.push(`*${words.total}: ${money(total, currency, lang)}*`);
  if (name) out.push(`${words.name}: ${name}`);
  if (area) out.push(`${words.area}: ${area}`);
  return out.join("\n");
}

/** A chat with this number, the message already written. With no number WhatsApp asks which chat to use. */
export const chat = (number, text) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
