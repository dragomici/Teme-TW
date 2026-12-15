// Products API – entry point
import path from "node:path";
import express from "express";
import cors from "cors";
import productsRouter from "./routes/products.js";

const app = express();

// Configuration comes from the environment (.env file), with safe defaults.
const PORT = process.env.PORT || 3000;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://127.0.0.1:5500,http://localhost:5500").split(",");

// ---------------------------------------------------------------- middleware
// Middleware = functions that run for every request, in this order, before the routes.

// Browsers block requests from a page on another origin (e.g. Live Server on port 5500)
// unless the server allows that origin. We allow only the origins we know.
app.use(cors({ origin: CORS_ORIGINS }));

// Parses a JSON request body into req.body (limit protects against huge bodies)
app.use(express.json({ limit: "100kb" }));

// Serves the files in ./public (the small front end) at http://localhost:3000/
app.use(express.static(path.join(import.meta.dirname, "public")));

// ---------------------------------------------------------------- routes
app.use("/api/products", productsRouter);

// Any other /api/… address: 404 as JSON
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ---------------------------------------------------------------- errors
// Error-handling middleware has FOUR parameters. Express calls it when a
// handler throws (in Express 5 also when an async handler rejects).
app.use((err, req, res, next) => {
  // express.json() could not parse the body → the client's fault
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The request body is too large." });
  }

  // Everything else is our fault. Log the details on the server,
  // but never send stack traces or internal messages to the client.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Products API running at http://localhost:${PORT}`);
});
