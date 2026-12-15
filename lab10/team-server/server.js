// Pokédex team server – entry point
// Start: npm install, then npm run dev → http://localhost:3000/
import path from "node:path";
import express from "express";
import cors from "cors";
import teamRouter from "./routes/team.js";

const app = express();

// Configuration comes from the environment (.env file), with safe defaults.
const PORT = process.env.PORT || 3000;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://127.0.0.1:5500,http://localhost:5500").split(",");

// ---------------------------------------------------------------- middleware
// Middleware = functions that run for every request, in this order, before the routes.

// A page from another origin (e.g. Live Server on port 5500) may call this API
// only if the server allows that origin. We allow only the origins we know.
app.use(cors({ origin: CORS_ORIGINS }));

// Parses a JSON request body into req.body (the limit protects against huge bodies)
app.use(express.json({ limit: "100kb" }));

// Serves the Pokédex front end in ./public at http://localhost:3000/
app.use(express.static(path.join(import.meta.dirname, "public")));

// ---------------------------------------------------------------- routes
app.use("/api/team", teamRouter);

// Any other /api/… address: 404 as JSON
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ---------------------------------------------------------------- errors
// Error-handling middleware has FOUR parameters. Express calls it when a
// handler throws (in Express 5 also when an async handler rejects).
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The request body is too large." });
  }
  // Our fault: log the details on the server, never send them to the client.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Pokédex team server running at http://localhost:${PORT}`);
});
