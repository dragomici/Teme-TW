// Data-access module – SQLite version (Track A).
// It replaces the array of Lab 9. The function names and results stay exactly as in Lab 9,
// so routes/team.js did not have to change (only the new filter in GET).
//
// RULE: user values are NEVER written into the SQL text.
//       They are passed as parameters ("?") and SQLite treats them as data.
import { db } from "./db.js";

const COLUMNS = "id, name, types, stats, image, height, weight, nickname, role";

// Statements whose SQL text never changes are prepared once, when the module loads.
const selectById = db.prepare(`SELECT ${COLUMNS} FROM team_members WHERE id = ?`);
const countAll = db.prepare("SELECT COUNT(*) AS n FROM team_members");
const insertMember = db.prepare(
  `INSERT INTO team_members (${COLUMNS}, added_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);
const deleteById = db.prepare("DELETE FROM team_members WHERE id = ?");

// A row has types and stats as JSON TEXT – the API sends real arrays and objects.
function toMember(row) {
  if (!row) {
    return null;
  }
  return { ...row, types: JSON.parse(row.types), stats: JSON.parse(row.stats) };
}

// LIKE has two wildcards of its own: % (any text) and _ (any one character).
// For "name contains q" they must be ordinary characters, so they are escaped with \
// (the SQL says ESCAPE '\'). "50%" → "%50\%%" finds only names that really contain "50%".
function containsPattern(text) {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

// TODO 2 – fixed. The old version glued role and q into the SQL text
// (role = '${role}', name LIKE '%${q}%'), so q = %') OR 1=1 -- returned every member.
// Now the WHERE is built only from FIXED text pieces with "?",
// and the values travel separately in the params array.
// LIKE is case-insensitive for a–z in SQLite, so ?q=SHEL finds "Shelly".
export async function getAll({ role, q } = {}) {
  const conditions = [];
  const params = [];

  if (role) {
    conditions.push("role = ?");
    params.push(role);
  }
  if (q) {
    conditions.push("(name LIKE ? ESCAPE '\\' OR nickname LIKE ? ESCAPE '\\')");
    const pattern = containsPattern(q);
    params.push(pattern, pattern);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT ${COLUMNS} FROM team_members ${where} ORDER BY added_at, id`).all(...params);
  return rows.map(toMember);
}

// TODO 3a: returns one member, or null.
// The id from the URL is TEXT ("25") – Number("25") = 25; Number("abc") = NaN finds nothing.
export async function getById(id) {
  return toMember(selectById.get(Number(id)));
}

// TODO 3b: returns the number of members (for the "max. 6" rule).
export async function count() {
  return countAll.get().n;
}

// TODO 4: stores the validated member and returns it as the API sends it.
// types and stats are stored as JSON TEXT; added_at keeps the order of adding.
export async function add(member) {
  insertMember.run(
    member.id,
    member.name,
    JSON.stringify(member.types),
    JSON.stringify(member.stats),
    member.image,
    member.height,
    member.weight,
    member.nickname,
    member.role,
    Date.now(),
  );
  return getById(member.id); // read it back: exactly what is in the database
}

// TODO 5: deletes the member with this id. Returns true if it existed, otherwise false.
export async function remove(id) {
  const result = deleteById.run(Number(id));
  return result.changes > 0;
}
