import { HtmlBasePlugin } from "@11ty/eleventy";
import { chat, money, weight } from "./money.js";

export default function (config) {
  config.addPlugin(HtmlBasePlugin);
  config.addPassthroughCopy({ public: "/", "money.js": "/money.js" });

  config.addFilter("money", money);
  config.addFilter("weight", weight);
  config.addFilter("chat", (text, number) => chat(number, text));
  config.addFilter("json", (value) => JSON.stringify(value).replace(/</g, "\\u003c"));
  config.addFilter("sizes", (prices) => Object.entries(prices).map(([grams, price]) => ({ grams: +grams, price })).sort((a, b) => a.grams - b.grams));

  // Each product once for each language, so that every product has its own page in both.
  config.addCollection("cards", (api) => {
    const products = api.getFilteredByTag("products").sort((a, b) => a.data.order - b.data.order);
    return products.flatMap(({ fileSlug, data }) =>
      data.shop.languages.map((lang) => ({
        slug: fileSlug, lang, color: data.color, photo: data.photo, soldOut: data.soldOut, prices: data.prices,
        name: data.name[lang], form: data.form[lang], note: data.note[lang], url: `${data.text[lang].home}${fileSlug}/`,
      })),
    );
  });
  config.addFilter("inLanguage", (cards, lang) => cards.filter((card) => card.lang === lang));

  return {
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: { input: "content", includes: "../_includes", data: "../_data", output: "_site" },
  };
}
