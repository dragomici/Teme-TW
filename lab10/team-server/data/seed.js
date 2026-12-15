// Fills the database with a starter team:   npm run seed
// Deletes all existing members first!
import { db } from "./db.js";

const stats = (hp, attack, defense, spAtk, spDef, speed) => ({
  hp, attack, defense, "special-attack": spAtk, "special-defense": spDef, speed,
});
const art = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const members = [
  { id: 6, name: "charizard", types: ["fire", "flying"], stats: stats(78, 84, 78, 109, 85, 100), image: art(6), height: 1.7, weight: 90.5, nickname: "Blaze", role: "Attacker" },
  { id: 7, name: "squirtle", types: ["water"], stats: stats(44, 48, 65, 50, 64, 43), image: art(7), height: 0.5, weight: 9, nickname: "Shelly", role: "Defender" },
  { id: 143, name: "snorlax", types: ["normal"], stats: stats(160, 110, 65, 65, 110, 30), image: art(143), height: 2.1, weight: 460, nickname: "", role: "Support" },
];

db.exec("DELETE FROM team_members");

const insert = db.prepare(
  "INSERT INTO team_members (id, name, types, stats, image, height, weight, nickname, role, added_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
);

// A transaction: either all rows are inserted, or none.
db.exec("BEGIN");
try {
  members.forEach((m, i) => {
    insert.run(m.id, m.name, JSON.stringify(m.types), JSON.stringify(m.stats), m.image, m.height, m.weight, m.nickname, m.role, Date.now() + i);
  });
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}

console.log(`Seeded ${members.length} team members.`);
