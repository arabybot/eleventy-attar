import { chat, message, money, sums, weight } from "./money.js";

const { lang, whatsapp, currency, delivery, text } = JSON.parse(document.getElementById("shop").textContent);
const order = document.getElementById("order");
const KEY = "order";

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
};
let lines = read();

const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* a private window: the order lives until the page closes */ }
  draw();
};
const same = (a, b) => a.slug === b.slug && a.grams === b.grams;

// The names on this page are in its language, whatever language the line was added in.
const names = Object.fromEntries([...document.querySelectorAll(".buy")].map((form) => [form.dataset.slug, form.dataset.name]));
const named = () => lines.map((line) => ({ ...line, name: names[line.slug] ?? line.name }));

for (const form of document.querySelectorAll(".buy")) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const size = form.elements.grams.length ? [...form.elements.grams].find((input) => input.checked) : form.elements.grams;
    const line = { slug: form.dataset.slug, name: form.dataset.name, grams: +size.value, price: +size.dataset.price, count: 1 };
    const there = lines.find((other) => same(other, line));
    if (there) { there.count += 1; there.price = line.price; } else lines.push(line);
    save();
  });
}

const button = (label, sign, name, act) => {
  const made = document.createElement("button");
  made.type = "button";
  made.textContent = sign;
  made.setAttribute("aria-label", `${label}: ${name}`);
  made.addEventListener("click", act);
  return made;
};

function draw() {
  const form = order?.querySelector("form");
  if (!form) return;
  const list = form.querySelector(".lines");
  const focused = document.activeElement?.closest?.(".lines") ? document.activeElement.getAttribute("aria-label") : null;
  list.replaceChildren(...named().map((line, at) => {
    const item = document.createElement("li");
    const title = document.createElement("span");
    title.textContent = `${line.name}${lang === "ar" ? "،" : ","} ${weight(line.grams, lang)}`;
    const cost = document.createElement("b");
    cost.textContent = money(line.price * line.count, currency, lang);
    const count = document.createElement("span");
    count.className = "count";
    const step = (by) => () => {
      lines[at].count += by;
      lines = lines.filter((other) => other.count > 0);
      save();
    };
    const number = document.createElement("output");
    number.textContent = line.count;
    count.append(button(line.count > 1 ? text.less : text.remove, "−", line.name, step(-1)), number, button(text.more, "+", line.name, step(1)));
    item.append(title, cost, count);
    return item;
  }));
  if (focused) [...list.querySelectorAll("button")].find((made) => made.getAttribute("aria-label") === focused)?.focus();

  const { carriage, total } = sums(lines, delivery);
  form.querySelector(".carriage").hidden = carriage === null;
  form.querySelector(".carriage dd").textContent = carriage === 0 ? text.free : carriage === null ? "" : money(carriage, currency, lang);
  form.querySelector(".total dd").textContent = money(total, currency, lang);
  form.hidden = lines.length === 0;
  order.querySelector(".empty").hidden = lines.length > 0;

  const bar = document.querySelector(".bar");
  bar.hidden = lines.length === 0;
  bar.querySelector(".bar-count").textContent = lines.reduce((sum, line) => sum + line.count, 0);
  bar.querySelector(".bar-total").textContent = money(total, currency, lang);
}

order?.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const { name, area } = event.target.elements;
  const written = message(named(), { words: text.message, currency, lang, delivery, name: name.value.trim(), area: area.value.trim() });
  location.href = chat(whatsapp, written);
});

addEventListener("storage", (event) => { if (event.key === KEY) { lines = read(); draw(); } });
draw();
