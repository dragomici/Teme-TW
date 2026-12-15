// Front end for the products API (Lab 8 techniques, now against OUR server).

// Absolute address, so that the page also works from Live Server (another origin → CORS).
const API_URL = "http://localhost:3000/api/products";

const form = document.getElementById("productForm");
const rowsEl = document.getElementById("productRows");
const statusEl = document.getElementById("status");

// ---------------------------------------------------------------- API calls

async function fetchProducts() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function createProduct(product) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // tells the server how to read the body
    body: JSON.stringify(product),
  });

  if (response.status === 400) {
    // The server explains what is wrong: { error, details: { field: message } }
    const problem = await response.json();
    const messages = Object.values(problem.details ?? {}).join(" ");
    throw new Error(messages || problem.error);
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
  // 404 means: already gone – for the user that is fine
  if (!response.ok && response.status !== 404) {
    throw new Error(`HTTP ${response.status}`);
  }
}

// ---------------------------------------------------------------- render

function renderProducts(products) {
  rowsEl.replaceChildren();

  products.forEach((product) => {
    const row = document.createElement("tr");

    for (const text of [product.id, product.title, product.category, `${product.price.toFixed(2)} EUR`, "★".repeat(product.rating)]) {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.append(cell);
    }

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-sm btn-outline-danger";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.id = product.id;
    deleteButton.setAttribute("aria-label", `Delete ${product.title}`);
    actionCell.append(deleteButton);
    row.append(actionCell);

    rowsEl.append(row);
  });

  statusEl.textContent = `${products.length} product(s) on the server.`;
}

// The server is the single source of truth: after every change we load the list again.
async function refresh() {
  try {
    renderProducts(await fetchProducts());
  } catch (error) {
    console.error(error);
    statusEl.textContent = "The API cannot be reached. Is the server running (npm run dev)?";
  }
}

// ---------------------------------------------------------------- events

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const product = {
    title: form.elements.title.value.trim(),
    category: form.elements.category.value.trim(),
    price: parseFloat(form.elements.price.value),
    rating: Number(form.elements.rating.value),
  };

  try {
    await createProduct(product);
    form.reset();
    await refresh();
  } catch (error) {
    statusEl.textContent = `Could not add the product. ${error.message}`;
  }
});

rowsEl.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) {
    return;
  }
  try {
    await deleteProduct(button.dataset.id);
    await refresh();
  } catch (error) {
    statusEl.textContent = "Could not delete the product. Please try again.";
  }
});

// ---------------------------------------------------------------- start
refresh();
