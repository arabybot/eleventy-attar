// Places an order in a real browser: node test/browser.mjs http://127.0.0.1:8080/
import assert from "node:assert/strict";
import { chromium } from "playwright";

const home = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const problems = [];
page.on("pageerror", (error) => problems.push(String(error)));
let sent = "";
await page.route("https://wa.me/**", (route) => { sent = route.request().url(); return route.fulfill({ body: "sent" }); });

await page.goto(home + "en/");
assert.ok(await page.locator(".order .empty").isVisible());
assert.ok(await page.locator(".bar").isHidden());

const cumin = page.locator('.buy[data-slug="cumin"]');
await cumin.getByRole("radio", { name: "250 g" }).click();
await cumin.getByRole("button").click();
await cumin.getByRole("button").click();
await page.locator('.buy[data-slug="turmeric"]').getByRole("button").click();
assert.equal(await page.locator(".bar-count").textContent(), "3");
assert.equal(await page.locator(".bar-total").textContent(), "EGP 310");

await page.getByRole("button", { name: "Less: Cumin" }).click();
assert.equal(await page.locator(".total dd").textContent(), "EGP 205");
await page.getByRole("button", { name: "More: Cumin" }).focus();
await page.keyboard.press("Enter");
assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "More: Cumin");

// The order survives a change of language, and is written in the new one.
await page.locator(".other").click();
await page.waitForURL(home);
assert.match(await page.locator(".lines").textContent(), /كمون بلدي/);

await page.locator('[name="name"]').fill("سارة & عمر");
await page.locator('[name="area"]').fill("الدقي، شارع 7 #3");
await page.locator(".send").click();
await page.waitForURL("https://wa.me/**");
const words = new URL(sent).searchParams.get("text");
assert.match(words, /كمون بلدي، 250 غرامًا × 2/);
assert.match(words, /الاسم: سارة & عمر\nالعنوان: الدقي، شارع 7 #3$/);
assert.deepEqual(problems, []);
console.log(words);
await browser.close();
