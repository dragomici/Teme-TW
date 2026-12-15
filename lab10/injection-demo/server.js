// Lab 10 – guided part: SQL injection, live.
// THIS FILE CONTAINS A DELIBERATE SECURITY HOLE. Never copy the "unsafe" route into real code.
import express from "express";
import { DatabaseSync } from "node:sqlite"; // built into Node.js – nothing to install

const app = express();
const PORT = 3000;

// ---------------------------------------------------------------- database
// ":memory:" = a database that lives only while the server runs. Perfect for a demo.
const db = new DatabaseSync(":memory:");

db.exec(`
  CREATE TABLE products (
    id       INTEGER PRIMARY KEY,
    title    TEXT    NOT NULL,
    category TEXT    NOT NULL,
    price    REAL    NOT NULL,
    archived INTEGER NOT NULL DEFAULT 0      -- 1 = must never be shown to customers
  ) STRICT;

  CREATE TABLE staff (
    id            INTEGER PRIMARY KEY,
    username      TEXT NOT NULL,
    password_hash TEXT NOT NULL
  ) STRICT;

  INSERT INTO products (title, category, price, archived) VALUES
    ('Wireless Mouse',      'office', 19.99, 0),
    ('Mechanical Keyboard', 'office', 74.50, 0),
    ('Headphones',          'audio',  59.90, 0),
    ('Prototype X (secret launch)', 'audio', 999.00, 1);

  INSERT INTO staff (username, password_hash) VALUES
    ('admin', '$2b$12$fakeHashForTheDemoOnly1234567890abcdef');
`);

// ---------------------------------------------------------------- routes

// UNSAFE: the user's text is glued into the SQL text.
app.get("/api/search-unsafe", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";

  const sql = `SELECT id, title, category, price FROM products
               WHERE archived = 0 AND title LIKE '%${q}%'`;

  console.log("SQL sent to the database:\n" + sql + "\n"); // look at this in the terminal!
  res.json(db.prepare(sql).all());
});

// SAFE (step 8 of the sheet): the SQL text is fixed and contains "?" instead of the user's text.
//   The value is passed separately to .all(…) and is always treated as data –
//   a ' inside it is just a character, it can never close anything.
app.get("/api/search", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const sql = `SELECT id, title, category, price FROM products
               WHERE archived = 0 AND title LIKE ?`;

  console.log("SQL sent to the database:\n" + sql + "\nValue: " + `%${q}%` + "\n");
  res.json(db.prepare(sql).all(`%${q}%`)); // the value travels separately
});

// The error handler hides database error messages from the client
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Injection demo running at http://localhost:${PORT}`);
});
