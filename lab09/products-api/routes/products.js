// Routes for the resource "products".
// This file translates between HTTP (requests, status codes, JSON) and the data module.
// It contains no storage logic.
import { Router } from "express";
import * as store from "../data/store.js";
import { validateProduct } from "../validation.js";

const router = Router();

// GET /api/products            → 200 + array
// GET /api/products?category=audio&q=head
router.get("/", async (req, res) => {
  // Query parameters are normally strings; anything else (e.g. ?q=a&q=b gives an array) is ignored
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;

  const products = await store.getAll({ category, q });
  res.json(products);
});

// GET /api/products/2          → 200 + object, or 404
router.get("/:id", async (req, res) => {
  // TODO 1
  const product = await store.getById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(product);
});

// POST /api/products           → 201 + created object, or 400 + errors
router.post("/", async (req, res) => {
  // TODO 3: validate first ...
  const { errors, value } = validateProduct(req.body);
  if (!value) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }
  // ... then store the validated "value" (not req.body)
  const product = await store.create(value);
  res.status(201).location(`/api/products/${product.id}`).json(product);
});

// PUT /api/products/2          → 200 + updated object, 400 or 404
router.put("/:id", async (req, res) => {
  const { errors, value } = validateProduct(req.body);
  if (!value) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  const product = await store.update(req.params.id, value);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(product);
});

// DELETE /api/products/2       → 204 (no body), or 404
router.delete("/:id", async (req, res) => {
  const existed = await store.remove(req.params.id);
  if (!existed) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.sendStatus(204);
});

export default router;
