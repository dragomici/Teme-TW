// Lab 9 – guided part: the smallest possible Express server
import express from "express";

const app = express();
const PORT = 3000;

// A route = HTTP method + path + handler function.
// req = the request (what the client sent), res = the response (what we send back).
app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

// TODO 1: GET /api/hello  → respond with JSON:  { "message": "Hello, world!" }
// TODO 2: read the query string: /api/hello?name=Ana  → { "message": "Hello, Ana!" }
app.get("/api/hello", (req, res) => {
  // req.query.name is a string, undefined (no ?name=) or an array (?name=a&name=b)
  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
  res.json({ message: `Hello, ${name || "world"}!` });
});

// TODO 3: GET /api/square/:n  → { "n": 4, "square": 16 }
//         req.params.n is a STRING → convert it and check it.
app.get("/api/square/:n", (req, res) => {
  const text = req.params.n.trim();
  const n = Number(text);
  // Number("") is 0 and Number("abc") is NaN – both must be refused
  if (text === "" || !Number.isFinite(n)) {
    return res.status(400).json({ error: "n must be a number" });
  }
  res.json({ n, square: n * n });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
