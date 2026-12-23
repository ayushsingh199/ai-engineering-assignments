import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "./catalogue.js";

const productName = z.string().trim().min(1).max(100).describe("Full or partial product name");
const money = z.number().finite().nonnegative();
const define = (name, description, schema, run) =>
  tool((input) => JSON.stringify(run(input)), { name, description, schema });

export const storeTools = [
  define(
    "search_product",
    "Look up a named product in OUR store: price, RAM and stock.",
    z.object({ productName }),
    (input) => searchProduct(input.productName),
  ),
  define(
    "filter_products",
    "List OUR store's products in a category, optionally by inclusive maximum price and minimum RAM. Results include out-of-stock items.",
    z.object({
      category: z.string().trim().min(1).max(50).describe("'laptop' or 'accessories'"),
      maxPrice: money.optional().describe("Inclusive maximum price in INR"),
      minRamGB: z.number().int().positive().max(1024).optional().describe("Minimum RAM in GB"),
    }),
    filterProducts,
  ),
  define(
    "check_stock",
    "Check whether a named product is available in OUR store.",
    z.object({ productName }),
    (input) => checkStock(input.productName),
  ),
  define(
    "calculate_bundle",
    "Exact combined price of several OUR-store products, with stock and budget checks. Use for any multi-item total.",
    z.object({
      items: z.array(z.object({ productName, quantity: z.number().int().positive().max(100).default(1) })).min(1).max(20),
      budget: money.optional().describe("Budget in INR"),
    }),
    calculateBundle,
  ),
];
