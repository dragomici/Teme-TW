// Server-side validation of a new team member.
// The checks in the browser (Lab 8) help the user. THESE checks protect the data:
// a request can come from anywhere (REST Client, curl, a modified page), not only from our form.

export const MAX_TEAM = 6;
export const ROLES = ["Attacker", "Defender", "Support", "Speedster"];
const STAT_KEYS = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];

const isWholeNumber = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

// Checks the body of POST /api/team.
// Returns { errors, value }:
//   errors – one message per invalid field ({} = valid)
//   value  – a NEW object with only the fields we accept (unknown fields are dropped)
export function validateMember(body) {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { errors: { body: "The request body must be a JSON object." }, value: null };
  }

  const errors = {};
  const { id, name, types, stats, image, height, weight, nickname = "", role } = body;

  // ---- the Pokémon (comes from PokéAPI through our front end) – ready
  if (!isWholeNumber(id, 1, 100000)) {
    errors.id = "id must be a whole number greater than 0.";
  }
  if (typeof name !== "string" || !/^[a-z0-9-]{1,40}$/.test(name)) {
    errors.name = "name must be 1–40 lower-case letters, digits or hyphens.";
  }
  if (!Array.isArray(types) || types.length < 1 || types.length > 2 ||
      !types.every((type) => typeof type === "string" && /^[a-z]{2,20}$/.test(type))) {
    errors.types = "types must be a list of one or two type names.";
  }
  if (typeof stats !== "object" || stats === null ||
      !STAT_KEYS.every((key) => isWholeNumber(stats[key], 1, 255))) {
    errors.stats = "stats must contain the six base stats as whole numbers from 1 to 255.";
  }
  if (image !== null && (typeof image !== "string" || !image.startsWith("https://"))) {
    errors.image = "image must be an https address or null.";
  }
  if (typeof height !== "number" || !(height > 0) || typeof weight !== "number" || !(weight > 0)) {
    errors.size = "height and weight must be numbers greater than 0.";
  }

  // ---- TODO 2: the fields from our form – the same rules as in the browser (Lab 8)
  //  nickname – optional (missing → "" thanks to the default above); if sent,
  //             a string with at most 15 characters after trim
  if (typeof nickname !== "string") {
    errors.nickname = "The nickname must be a text (at most 15 characters).";
  } else if (nickname.trim().length > 15) {
    errors.nickname = "The nickname can have at most 15 characters.";
  }
  //  role – must be exactly one of ROLES (includes() is false for numbers, null, …)
  if (!ROLES.includes(role)) {
    errors.role = `role must be one of: ${ROLES.join(", ")}.`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }

  // Build the stored object ourselves – never store req.body as it is.
  const cleanStats = {};
  STAT_KEYS.forEach((key) => { cleanStats[key] = stats[key]; });
  return {
    errors,
    value: { id, name, types: [...types], stats: cleanStats, image, height, weight, nickname: nickname.trim(), role },
  };
}
