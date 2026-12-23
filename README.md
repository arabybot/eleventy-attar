# Attar · عطّار

[![Tests](https://github.com/arabybot/eleventy-attar/actions/workflows/tests.yml/badge.svg)](https://github.com/arabybot/eleventy-attar/actions/workflows/tests.yml)

A small shop for [Eleventy](https://www.11ty.dev/) whose orders arrive on WhatsApp. The customer picks products and amounts, writes a name and an address, and WhatsApp opens with the whole order written. No server, no database, no payment account.

**[See it running](https://arabybot.com/demo/attar/)** · [in English](https://arabybot.com/demo/attar/en/)

![The shop in Arabic: jars of spices, each with its amounts and prices, and the order beside them](docs/shop.webp)

What arrives in your chat:

```
Hello, I would like to order:

• Cumin, 250 g × 2: EGP 210
• Turmeric, 100 g × 1: EGP 40

Delivery: EGP 60
*Total: EGP 310*
Name: Sara
Address: Dokki, 7 Tahrir St
```

- **A product is one small file**: its names, its prices by weight, a line about it. No photo yet? The jar is drawn in the colour you write.
- **Arabic and English** from the same file, right to left and left to right, and the order follows the customer from one to the other.
- **Any currency**, with its own decimals: EGP 45, SAR 45.50, KWD 1.250.
- **Delivery** at one price, free above an amount, or left for the chat.
- A page for each product with its price for search engines, sold-out products, and a basket that is still there tomorrow.
- One HTML file and 6 KB of JavaScript a page.

## Start

```bash
npx degit arabybot/eleventy-attar my-shop
cd my-shop
npm install
npm start
```

Or press **Use this template** on GitHub. Node.js 20 or newer.

| To change | Open |
|---|---|
| Your WhatsApp number (first of all), currency and delivery | `_data/shop.js` |
| The shop's name and all its words | `_data/text.js` |
| The products | `content/products` |
| The colours | the top of `_includes/style.css` |

A product:

```yaml
---
order: 1
color: "#8a6a3b"
photo: /cumin.webp   # leave this line out for the drawn jar
name:
  ar: كمون بلدي
  en: Cumin
form:
  ar: حبوب كاملة
  en: Whole seeds
note:
  ar: يُحمّص دقيقتين قبل الطحن.
  en: Toast it for two minutes before grinding.
prices: # grams: price
  "100": 45
  "250": 105
soldOut: true        # when it is
---
```

`npm run build` writes the shop to `_site`. Put it on any static host. If it lives in a folder, such as `example.com/shop/`, set `PATH_PREFIX=/shop/` when you build.

## Good to know

- The order is a message the customer sends, so read the prices again before you confirm it.
- It works with an ordinary WhatsApp number and with WhatsApp Business.
- When the messages become many, [ArabyBot](https://arabybot.com/?lang=en) answers them on the same number. It is a paid service, and this starter does not need it.

## بالعربية

محل صغير لأداة Eleventy تصل طلباته على واتساب: يختار الزبون المنتجات والكميات، ويكتب اسمه وعنوانه، فيفتح واتساب والطلب مكتوب كاملًا. لا يحتاج إلى سيرفر ولا قاعدة بيانات. اكتب رقمك وعملتك في `_data/shop.js`، وضع لكل منتج ملفًا في `content/products`. [شاهد المحل يعمل](https://arabybot.com/demo/attar/).

## Licence

MIT. Made by ArabyBot, with an AI assistant writing part of the code; every change is built, and an order is placed in a real browser, by the workflow above.
