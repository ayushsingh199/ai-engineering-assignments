import test from "node:test";
import assert from "node:assert/strict";
import { serve } from "@course/shared/testing";
import { createShoppingApp } from "../06-shopping-advisor/app.js";
import { calculateBundle, checkStock, filterProducts, ramInGB, searchProduct } from "../06-shopping-advisor/catalogue.js";
import { storeTools } from "../06-shopping-advisor/tools.js";
import { call, fakeSearch, quiet, script, toolResults } from "./helpers.js";

const names = (result) => result.products.map((p) => p.name);

test("lookup, stock and unknown products", () => {
  assert.equal(searchProduct("macbook  AIR").products[0].price, 90000);
  assert.deepEqual(names(searchProduct("asus")), ["ASUS Vivobook"]);
  assert.equal(searchProduct("iPhone").found, false);
  assert.deepEqual(checkStock("Dell Inspiron").products, [{ name: "Dell Inspiron", stock: 0, available: false }]);
});

test("filters apply an inclusive price and numeric RAM", () => {
  assert.deepEqual(names(filterProducts({ category: "Laptops", maxPrice: 60000 })), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  const student = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 }).products;
  assert.deepEqual(student.filter((p) => p.available).map((p) => p.name), ["ASUS Vivobook"]);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 64 }).count, 0);
  assert.equal(filterProducts({ category: "accessory" }).count, 2);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.equal(ramInGB({ ram: "16GB" }), 16);
  assert.equal(ramInGB({}), null);
});

test("bonus: bundle totals, budget, stock and bad items", () => {
  const items = [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }, { productName: "Mechanical Keyboard", quantity: 1 }];
  const bundle = calculateBundle({ items, budget: 60000 });
  assert.equal(bundle.total, 60000);
  assert.equal(bundle.withinBudget, true);
  assert.equal(calculateBundle({ items: [{ productName: "Dell Inspiron", quantity: 1 }] }).purchasable, false);
  const split = [{ productName: "MacBook Air", quantity: 2 }, { productName: "macbook", quantity: 2 }];
  assert.equal(calculateBundle({ items: split }).purchasable, false, "repeated items share the same stock");
  assert.equal(calculateBundle({ items: [{ productName: "iPhone", quantity: 1 }] }).valid, false);
});

test("tool schemas reject invalid arguments", async () => {
  const filter = storeTools.find((t) => t.name === "filter_products");
  for (const bad of [{ category: "laptop", maxPrice: -1 }, { category: "laptop", minRamGB: 0 }, { maxPrice: 5 }]) await assert.rejects(filter.invoke(bad));
});

test("market comparison combines store and web tools and drops invented links", async (t) => {
  quiet(t);
  const { search, queries } = fakeSearch({ results: [{ url: "https://shop.example/vivobook/" }] });
  const llm = script(
    [call("search_product", { productName: "ASUS Vivobook" })],
    [call("tavily_search", { query: "ASUS Vivobook 16GB price India" })],
    "Store INR 55,000. Online: https://shop.example/vivobook and https://fake.example/p",
  );
  const api = await serve(createShoppingApp({ llm, searchTool: search }));
  t.after(api.close);
  const { body } = await api.post("/shopping/chat", { prompt: "Compare ASUS Vivobook with online prices" });
  assert.equal(body.response, "Store INR 55,000. Online: https://shop.example/vivobook and [link removed: not in search results]");
  assert.equal(toolResults(llm)[0].products[0].price, 55000);
  assert.equal(queries.length, 1);
  assert.equal((await api.post("/shopping/chat", { prompt: 9 })).status, 400);
});
