import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import text from "../_data/text.js";
import { chat, message, money, sums, weight } from "../money.js";

const PREFIX = "/demo/attar/";
const site = mkdtempSync(join(tmpdir(), "attar-"));
execFileSync("npx", ["eleventy", "--quiet", `--output=${site}`], {
  env: { ...process.env, PATH_PREFIX: PREFIX, SITE_URL: "https://example.org" },
  stdio: "inherit",
});
const read = (path) => readFileSync(join(site, path), "utf8");
const pages = readdirSync(site, { recursive: true }).filter((path) => path.endsWith(".html"));
const delivery = { price: 60, freeFrom: 900 };

test("each currency has its own decimals", () => {
  assert.equal(money(45, "EGP", "en"), "EGP 45");
  assert.equal(money(45.5, "SAR", "en"), "SAR 45.50");
  assert.equal(money(1.25, "KWD", "en"), "KWD 1.250");
  assert.equal(money(1.25, "KWD", "ar"), "1.250 د.ك.");
  assert.equal(money(45, "EGP", "ar"), "45 ج.م.");
});

test("weights change to kilos", () => {
  assert.equal(weight(250, "en"), "250 g");
  assert.equal(weight(1500, "en"), "1.5 kg");
  assert.match(weight(1000, "ar"), /كيلوغرام/);
});

test("delivery is added, free above the limit, and left out when there is none", () => {
  const line = (price, count) => [{ price, count }];
  assert.deepEqual(sums(line(100, 2), delivery), { goods: 200, carriage: 60, total: 260 });
  assert.deepEqual(sums(line(450, 2), delivery), { goods: 900, carriage: 0, total: 900 });
  assert.deepEqual(sums(line(100, 2), null), { goods: 200, carriage: null, total: 200 });
  assert.deepEqual(sums([], delivery), { goods: 0, carriage: null, total: 0 });
});

test("the message has every line, the sum, and who and where", () => {
  const lines = [{ name: "Cumin", grams: 250, count: 2, price: 105 }, { name: "Turmeric", grams: 100, count: 1, price: 40 }];
  assert.equal(
    message(lines, { words: text.en.message, currency: "EGP", lang: "en", delivery, name: "Sara & Omar", area: "Dokki" }),
    "Hello, I would like to order:\n\n• Cumin, 250 g × 2: EGP 210\n• Turmeric, 100 g × 1: EGP 40\n\nDelivery: EGP 60\n*Total: EGP 310*\nName: Sara & Omar\nAddress: Dokki",
  );
});

test("the link keeps signs and line breaks", () => {
  const link = chat("+20 100 000 0000", "a & b\n#1");
  assert.equal(link, "https://wa.me/201000000000?text=a%20%26%20b%0A%231");
  assert.equal(new URL(link).searchParams.get("text"), "a & b\n#1");
  assert.equal(chat("", "hello"), "https://wa.me/?text=hello");
});

test("each page says its language and direction", () => {
  for (const page of pages) {
    assert.match(read(page), page.startsWith("en/") ? /<html lang="en" dir="ltr">/ : /<html lang="ar" dir="rtl">/, page);
  }
});

test("every product has a page in both languages, tied to each other", () => {
  for (const page of ["cumin/index.html", "en/cumin/index.html"]) {
    assert.ok(read(page).includes(`hreflang="ar" href="https://example.org${PREFIX}cumin/"`), page);
    assert.ok(read(page).includes(`hreflang="en" href="https://example.org${PREFIX}en/cumin/"`), page);
  }
});

test("search engines get the price and whether it is there", () => {
  const data = (page) => JSON.parse(read(page).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(data("cumin/index.html").offers.lowPrice, 45);
  assert.equal(data("cumin/index.html").offers.availability, "https://schema.org/InStock");
  assert.equal(data("cinnamon/index.html").offers.availability, "https://schema.org/OutOfStock");
});

test("what is sold out cannot be ordered", () => {
  assert.doesNotMatch(read("cinnamon/index.html"), /class="buy"/);
});

test("every link inside the site opens something", () => {
  for (const page of pages) {
    for (const [, href] of read(page).matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      assert.ok(href.startsWith(PREFIX), `${page}: ${href} misses the prefix`);
      const file = decodeURI(href.slice(PREFIX.length));
      assert.ok(existsSync(join(site, file.endsWith("/") || file === "" ? join(file, "index.html") : file)), `${page}: ${href}`);
    }
  }
});

test("no template code is left on a page", () => {
  for (const page of pages) assert.doesNotMatch(read(page).replace(/<style>.*?<\/style>/gs, ""), /\{%|\{\{|undefined|\[object/, page);
});
