// Fictional store catalogue from the assignment. Prices are INR.
export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const normalise = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const singular = (text) => normalise(text).replace(/ies$/, "y").replace(/s$/, "");
const view = (product) => ({ ...product, currency: "INR", available: product.stock > 0 });

/** Numeric capacity of a RAM string such as "16GB", or null when a product has none. */
export function ramInGB(product) {
  const match = /^(\d+)\s*GB$/i.exec(product.ram ?? "");
  return match ? Number(match[1]) : null;
}

/** Products whose name contains every word of the query. An exact name wins outright. */
function findByName(productName) {
  const query = normalise(productName);
  if (!query) return [];
  const exact = products.filter((product) => normalise(product.name) === query);
  if (exact.length) return exact;
  return products.filter((product) => {
    const words = normalise(product.name).split(" ");
    return query.split(" ").every((word) => words.includes(word));
  });
}

const notFound = (productName) => ({ found: false, message: `"${productName}" is not in the store catalogue.` });

export function searchProduct(productName) {
  const matches = findByName(productName);
  return matches.length ? { found: true, products: matches.map(view) } : notFound(productName);
}

/** maxPrice is inclusive. Out-of-stock items are returned with available: false. */
export function filterProducts({ category, maxPrice = Infinity, minRamGB = 0 }) {
  const matches = products.filter(
    (product) =>
      singular(product.category) === singular(category) &&
      product.price <= maxPrice &&
      (minRamGB === 0 || (ramInGB(product) ?? 0) >= minRamGB),
  );
  return { count: matches.length, products: matches.map(view), categories: [...new Set(products.map((p) => p.category))] };
}

export function checkStock(productName) {
  const matches = findByName(productName);
  return matches.length
    ? { found: true, products: matches.map(({ name, stock }) => ({ name, stock, available: stock > 0 })) }
    : notFound(productName);
}

/** Bonus: exact cost of several products, with stock and budget checks. */
export function calculateBundle({ items, budget }) {
  const quantities = new Map();
  const problems = [];
  for (const { productName, quantity } of items) {
    const matches = findByName(productName);
    if (matches.length === 1) quantities.set(matches[0], (quantities.get(matches[0]) ?? 0) + quantity);
    else problems.push(matches.length ? `"${productName}" matches several products` : notFound(productName).message);
  }
  if (problems.length) return { valid: false, problems };

  const lines = [...quantities].map(([product, quantity]) => ({
    name: product.name, unitPrice: product.price, quantity,
    lineTotal: product.price * quantity, inStock: product.stock >= quantity,
  }));
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  return {
    valid: true, currency: "INR", lines, total, purchasable: lines.every((line) => line.inStock),
    ...(budget !== undefined && { budget, withinBudget: total <= budget, difference: budget - total }),
  };
}
