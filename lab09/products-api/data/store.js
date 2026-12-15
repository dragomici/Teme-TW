// Data-access module: the ONLY place that knows where the products are stored.
// In this lab: an array in memory (lost when the server restarts).
// In Lab 10 we replace the inside of these functions by a database –
// the routes will not change, because the function names and results stay the same.
//
// All functions are async, because real databases answer asynchronously.

let products = [
  { id: 1, title: "Wireless Mouse", category: "office", price: 19.99, rating: 4 },
  { id: 2, title: "Mechanical Keyboard", category: "office", price: 74.5, rating: 5 },
  { id: 3, title: "Headphones", category: "audio", price: 59.9, rating: 4 },
];

let nextId = 4;

// Returns all products, optionally filtered.
//   category – exact category
//   q        – text that must appear in the title (case-insensitive)
export async function getAll({ category, q } = {}) {
  let result = products;

  if (category) {
    result = result.filter((product) => product.category === category.toLowerCase());
  }
  if (q) {
    result = result.filter((product) => product.title.toLowerCase().includes(q.toLowerCase()));
  }

  return result;
}

// Returns one product, or null if the id does not exist.
export async function getById(id) {
  return products.find((product) => product.id === Number(id)) ?? null;
}

// Stores a new product and returns it (including its new id).
export async function create(data) {
  // TODO 2: the server chooses the id, never the client
  const product = { id: nextId, ...data };
  nextId += 1;
  products.push(product);
  return product;
}

// Replaces the data of an existing product. Returns the updated product, or null.
export async function update(id, data) {
  const index = products.findIndex((product) => product.id === Number(id));
  if (index === -1) {
    return null;
  }
  products[index] = { id: products[index].id, ...data };
  return products[index];
}

// Deletes a product. Returns true if it existed.
export async function remove(id) {
  const lengthBefore = products.length;
  products = products.filter((product) => product.id !== Number(id));
  return products.length < lengthBefore;
}
