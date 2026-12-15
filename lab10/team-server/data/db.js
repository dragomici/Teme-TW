// Opens the SQLite database and makes sure the table exists.
// node:sqlite is built into Node.js (24.15+: no flag, no npm package needed).
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// Relative paths are resolved from the project folder, not from the terminal's folder
const DB_FILE = path.resolve(import.meta.dirname, "..", process.env.DB_FILE || "data/team.db");

export const db = new DatabaseSync(DB_FILE);

// The table – the second line of defence after validation.js.
// STRICT = SQLite rejects values of the wrong type (normally it would accept "abc" in a REAL column).
//
// TODO 1: the two columns from our form, with the SAME rules as validation.js:
//   nickname – optional ('' when missing), at most 15 characters, stored without spaces around it (trim)
//   role     – required, exactly one of the four roles (IN compares case-sensitively: 'attacker' is refused)
// After changing the table: delete data/team.db and run "npm run seed" again
// (CREATE TABLE IF NOT EXISTS does not change a table that already exists).
db.exec(`
  CREATE TABLE IF NOT EXISTS team_members (
    id       INTEGER PRIMARY KEY,                          -- the Pokémon id (Pikachu = 25): no duplicates possible
    name     TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
    types    TEXT    NOT NULL CHECK (json_valid(types)),   -- JSON text, e.g. '["grass","poison"]'
    stats    TEXT    NOT NULL CHECK (json_valid(stats)),   -- JSON text, e.g. '{"hp":45, …}'
    image    TEXT    CHECK (image IS NULL OR image LIKE 'https://%'),
    height   REAL    NOT NULL CHECK (height > 0),
    weight   REAL    NOT NULL CHECK (weight > 0),
    nickname TEXT    NOT NULL DEFAULT ''
                     CHECK (length(nickname) <= 15 AND nickname = trim(nickname)),
    role     TEXT    NOT NULL
                     CHECK (role IN ('Attacker', 'Defender', 'Support', 'Speedster')),
    added_at INTEGER NOT NULL                              -- Date.now(): keeps the order of adding
  ) STRICT;
`);
