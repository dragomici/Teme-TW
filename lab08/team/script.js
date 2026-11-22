// ---------------------------------------------------------------
// Pokédex Team Builder – starter (Lab 8 homework)
// Work through TODO 1 ... TODO 8 (see the lab sheet, section 3).
// Search form -> validate -> fetch from PokéAPI -> state -> render
// "Add to team" form with validation -> team kept in localStorage.
// API: https://pokeapi.co/docs/v2 – free, no API key.
// Open with Live Server.
// ---------------------------------------------------------------

const API_URL = "https://pokeapi.co/api/v2/pokemon/";
const STORAGE_KEY = "pokedex-team";
const MAX_TEAM = 6;
const ROLES = ["Attacker", "Defender", "Support", "Speedster"];

// The six stat names used by PokéAPI, with the labels we show.
// Some keys contain a hyphen, so we read them with brackets: stats["special-attack"]
const STAT_LABELS = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

// ---------- STATE ----------
const state = {
  status: "idle",   // "idle" | "loading" | "notfound" | "error" | "done"
  query: "",        // what was searched (for the messages)
  error: "",        // details for the "error" state (no connection / status code)
  pokemon: null,    // the found Pokémon, in OUR shape (see toPokemon)
  team: loadTeam(), // the team members, from localStorage
};

// ---------- DOM references ----------
const searchForm = document.querySelector("#searchForm");
const searchButton = searchForm.querySelector("button");
const queryInput = document.querySelector("#query");
const queryError = document.querySelector("#queryError");
const resultEl = document.querySelector("#result");
const addSection = document.querySelector("#addSection");
const addForm = document.querySelector("#addForm");
const addStatus = document.querySelector("#addStatus");
const teamEl = document.querySelector("#team");
const teamTitle = document.querySelector("#teamTitle");
const teamSummary = document.querySelector("#teamSummary");

// ---------- helpers (ready) ----------

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// "mr-mime" → "Mr-mime"
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Sum of the six base stats, e.g. 320 for Pikachu
function totalStats(pokemon) {
  let total = 0;
  for (const key of Object.keys(STAT_LABELS)) {
    total += pokemon.stats[key];
  }
  return total;
}

// ---------- TODO 1: the search form ----------

// Returns an error message, or "" when the text is fine.
function validateQuery(query) {
  // TODO 1b: three rules, in this order
  if (query === "") return "Type a name or a number.";
  if (query.length > 30) return "At most 30 characters.";
  if (!/^[a-z0-9-]+$/.test(query)) return "Use only letters, digits and hyphens (e.g. mr-mime).";
  return "";
}

// "  Mr Mime " → "mr-mime"
function normaliseQuery(text) {
  return text.trim().toLowerCase().replace(/\s+/g, "-");
}

function showQueryError(message) {
  queryError.textContent = message;
  queryInput.setAttribute("aria-invalid", message ? "true" : "false");
}

searchForm.addEventListener("submit", (event) => {
  // TODO 1a
  event.preventDefault(); // no page reload
  const query = normaliseQuery(queryInput.value);
  const error = validateQuery(query);
  showQueryError(error);
  if (error) {
    queryInput.focus();
    return;
  }

  // a new search: the messages of the add form belong to the old Pokémon
  showErrors({});
  loadPokemon(query);
});

// remove the message as soon as the input is correct again
queryInput.addEventListener("input", () => {
  if (queryError.textContent) showQueryError(validateQuery(normaliseQuery(queryInput.value)));
});

// ---------- TODO 2: fetch one Pokémon ----------

// Returns our Pokémon object, or null when the API answers 404 (no such Pokémon).
// Throws an Error for every other problem (no connection, 500 …).
async function getPokemon(query) {
  // TODO 2: a 404 is a normal answer for fetch, not an error – so we check the status
  const response = await fetch(API_URL + encodeURIComponent(query));
  if (response.status === 404) return null; // "atlantis" → 404 "Not Found"
  if (!response.ok) throw new Error(`PokéAPI answered with status ${response.status}.`);
  const raw = await response.json();
  return toPokemon(raw);
}

// ---------- TODO 3: keep only what we need ----------

// The API answer is big (moves, games, sprites …). We keep a small object –
// it is easier to render and small enough for localStorage.
function toPokemon(raw) {
  // TODO 3: only the six stats we show (the keys come from STAT_LABELS)
  const stats = {};
  raw.stats.forEach((entry) => {
    if (entry.stat.name in STAT_LABELS) {
      stats[entry.stat.name] = entry.base_stat;
    }
  });

  return {
    id: raw.id,
    name: raw.name,
    types: raw.types.map((entry) => entry.type.name),
    stats,
    // ?. stops when a part is missing; no picture at all → null (createImage shows "No picture")
    image: raw.sprites?.other?.["official-artwork"]?.front_default || raw.sprites?.front_default || null,
    height: raw.height / 10, // decimetres → metres
    weight: raw.weight / 10, // hectograms → kilograms
  };
}

// ---------- TODO 4: load and the three states ----------

async function loadPokemon(query) {
  // TODO 4a
  state.query = query;
  state.pokemon = null;
  state.error = "";
  state.status = "loading";
  render();

  try {
    const pokemon = await getPokemon(query);
    if (pokemon === null) {
      state.status = "notfound";
    } else {
      state.pokemon = pokemon;
      state.status = "done";
    }
  } catch (error) {
    state.status = "error";
    // fetch throws a TypeError only when there is no connection at all
    state.error = error instanceof TypeError
      ? "Check your internet connection and try again."
      : error.message;
  }
  render();
}

// ---------- TODO 5: read and validate the "Add to team" form ----------

function readAddForm() {
  // TODO 5a: FormData reads every field with a name – always as text
  const formData = new FormData(addForm);
  return {
    nickname: String(formData.get("nickname") || "").trim(),
    role: String(formData.get("role") || ""),
  };
}

// Returns { fieldName: "message" }. The key "form" is for team rules
// that belong to no single field. Empty object = no errors.
function validateMember(values, pokemon) {
  const errors = {};
  // TODO 5b
  if (values.nickname.length > 15) {
    errors.nickname = "The nickname can have at most 15 characters.";
  }
  if (!ROLES.includes(values.role)) {
    errors.role = "Choose a role from the list.";
  }
  if (state.team.length >= MAX_TEAM) {
    errors.form = `Your team is full (${MAX_TEAM} members). Remove a member first.`;
  } else if (state.team.some((member) => member.id === pokemon.id)) {
    errors.form = `${capitalize(pokemon.name)} is already in your team.`;
  }
  return errors;
}

// ---------- TODO 6: show the messages and add the member ----------

function showErrors(errors) {
  // TODO 6a
  const fields = ["nickname", "role"];

  fields.forEach((field) => {
    const message = errors[field] || "";
    document.querySelector(`#error-${field}`).textContent = message;
    addForm.elements[field].setAttribute("aria-invalid", message ? "true" : "false");
  });

  addStatus.className = errors.form ? "status error" : "status";
  addStatus.textContent = errors.form || "";

  const firstWrong = fields.find((field) => errors[field]);
  if (firstWrong) addForm.elements[firstWrong].focus();
}

addForm.addEventListener("submit", (event) => {
  // TODO 6b
  event.preventDefault();
  if (state.pokemon === null) return;

  const values = readAddForm();
  const errors = validateMember(values, state.pokemon);
  showErrors(errors);
  if (Object.keys(errors).length > 0) return;

  const member = { ...state.pokemon, nickname: values.nickname, role: values.role };
  state.team.push(member);

  addForm.reset();
  addStatus.className = "status ok";
  addStatus.textContent = `${values.nickname || capitalize(member.name)} joined your team as ${values.role}.`;
  saveTeam(); // writes a warning into addStatus if the team cannot be saved
  render();
});

// ---------- TODO 7: localStorage ----------

function loadTeam() {
  // TODO 7a: nothing saved → getItem gives null → JSON.parse(null) is null → []
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // keep only entries that look like a member, so a changed value cannot break the page
    return saved.filter(isValidMember).slice(0, MAX_TEAM);
  } catch (error) {
    return []; // the text was not valid JSON
  }
}

function isValidMember(member) {
  return typeof member === "object" && member !== null
    && typeof member.id === "number"
    && typeof member.name === "string"
    && Array.isArray(member.types)
    && typeof member.stats === "object" && member.stats !== null
    && Object.keys(STAT_LABELS).every((key) => typeof member.stats[key] === "number");
}

function saveTeam() {
  // TODO 7b: only the team is stored – nothing secret
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.team));
  } catch (error) {
    addStatus.className = "status error";
    addStatus.textContent = "The team could not be saved in this browser (storage full or blocked). It will be lost after a reload.";
  }
}

// ---------- RENDER (helpers ready) ----------

function createTypeList(types) {
  const list = createEl("ul", "types");
  types.forEach((type) => list.append(createEl("li", "type", type)));
  return list;
}

function createImage(pokemon) {
  if (!pokemon.image) return createEl("p", "muted", "No picture");
  const img = document.createElement("img");
  img.src = pokemon.image;
  img.alt = `Picture of ${capitalize(pokemon.name)}`;
  return img;
}

// The big card of the search result (ready – it needs the object from toPokemon)
function createPokemonCard(pokemon) {
  const article = createEl("article", "pokemon");
  const info = createEl("div", "info");

  const title = createEl("h3", "", capitalize(pokemon.name) + " ");
  title.append(createEl("span", "number", `#${pokemon.id}`));

  const stats = createEl("dl", "stats");
  Object.keys(STAT_LABELS).forEach((key) => {
    const value = pokemon.stats[key];
    const bar = createEl("div", "bar");
    bar.setAttribute("aria-hidden", "true"); // the number is already there as text
    const fill = createEl("span");
    fill.style.width = `${Math.min(100, (value / 200) * 100)}%`;
    bar.append(fill);
    stats.append(createEl("dt", "", STAT_LABELS[key]), createEl("dd", "", value), bar);
  });

  info.append(
    title,
    createTypeList(pokemon.types),
    stats,
    createEl("p", "muted", `Total ${totalStats(pokemon)} · ${pokemon.height} m · ${pokemon.weight} kg`),
  );
  article.append(createImage(pokemon), info);
  return article;
}

function renderResult() {
  // TODO 4b: besides "idle" and "done", the three other states – always with textContent
  if (state.status === "idle") {
    resultEl.replaceChildren();
  } else if (state.status === "done") {
    resultEl.replaceChildren(createPokemonCard(state.pokemon));
  } else if (state.status === "loading") {
    resultEl.replaceChildren(createEl("p", "loading", `Looking for "${state.query}"…`));
  } else if (state.status === "notfound") {
    resultEl.replaceChildren(createEl("p", "warning box",
      `No Pokémon called "${state.query}" was found. Check the spelling (e.g. mr-mime) or try a number such as 25.`));
  } else if (state.status === "error") {
    resultEl.replaceChildren(createEl("p", "error box", `Could not load data from PokéAPI. ${state.error}`));
  }

  // no second search while one is running
  searchButton.disabled = state.status === "loading";

  // the add form only makes sense when a Pokémon is shown
  addSection.hidden = state.status !== "done";
}

// ---------- TODO 8: the team, remove, summary ----------

// One team member (ready)
function createMemberItem(member) {
  const li = createEl("li", "member");
  const name = capitalize(member.name);
  const heading = member.nickname ? `${member.nickname} (${name})` : name;

  const removeButton = createEl("button", "remove", "Remove");
  removeButton.type = "button";
  removeButton.setAttribute("aria-label", `Remove ${heading} from the team`);
  removeButton.addEventListener("click", () => handleRemove(member.id));

  li.append(
    createImage(member),
    createEl("h3", "", heading),
    createEl("p", "muted", `${member.role} · total ${totalStats(member)}`),
    createTypeList(member.types),
    removeButton,
  );
  return li;
}

function renderTeam() {
  teamTitle.textContent = `My team (${state.team.length}/${MAX_TEAM})`;
  // TODO 8a
  teamEl.replaceChildren(...state.team.map(createMemberItem));

  if (state.team.length === 0) {
    teamSummary.textContent = "Your team is empty. Search a Pokémon and add it.";
    return;
  }

  // every type only once: [["grass", "poison"], ["fire"]] → flat → Set
  const types = [...new Set(state.team.map((member) => member.types).flat())];

  // strongest = highest total; sort a COPY so the team keeps its order
  const strongest = [...state.team].sort((a, b) => totalStats(b) - totalStats(a))[0];
  const strongestName = strongest.nickname
    ? `${strongest.nickname} (${capitalize(strongest.name)})`
    : capitalize(strongest.name);

  teamSummary.textContent = `Types covered (${types.length}): ${types.join(", ")} · `
    + `Strongest: ${strongestName} with a total of ${totalStats(strongest)}`;
}

function handleRemove(id) {
  // TODO 8b
  state.team = state.team.filter((member) => member.id !== id);
  saveTeam();
  render();
}

function render() {
  renderResult();
  renderTeam();
}

// ---------- start ----------
render();
