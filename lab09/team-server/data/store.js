// Data-access module: the ONLY place that knows where the team is stored.
// Lab 9: an array in memory – the team is lost when the server restarts.
// Lab 10: the inside of these functions talks to a database instead;
// the routes do not change, because the function names and results stay the same.
//
// All functions are async, because real databases answer asynchronously.

let team = [];

// Returns all team members, in the order they were added.
export async function getAll() {
  return team;
}

// Returns the member with this Pokémon id, or null.
export async function getById(id) {
  return team.find((member) => member.id === Number(id)) ?? null;
}

// Number of members (used for the "max. 6" rule).
export async function count() {
  return team.length;
}

// Stores a new member and returns it.
export async function add(member) {
  // TODO 1a
  team.push(member);
  return member;
}

// Deletes the member with this id. Returns true if it existed, otherwise false.
export async function remove(id) {
  // TODO 1b: id comes from the URL, so it is a STRING ("25") – compare with Number(id)
  const lengthBefore = team.length;
  team = team.filter((member) => member.id !== Number(id));
  return team.length < lengthBefore;
}
