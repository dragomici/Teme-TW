// ---------------------------------------------------------------
// Pokédex Team Builder 2.0 (Lab 9 homework: TODO 5–8 here, TODO 1–4 on the server)
// Same app as Lab 8, but the team lives on OUR server (Express, /api/team)
// instead of localStorage. Searching still uses PokéAPI.
// Open http://localhost:3000/ (served by the server) or with Live Server (CORS).
// ---------------------------------------------------------------

const API_URL = "https://pokeapi.co/api/v2/pokemon/";
// Our own API. An absolute URL, so the page also works from Live Server (port 5500).
const TEAM_API = "http://localhost:3000/api/team";
const MAX_TEAM = 6;
const ROLES = ["Attacker", "Defender", "Support", "Speedster"];
const SERVER_DOWN = "The server is not reachable. Is it running (npm run dev)?";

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
  team: [],              // the team members, as the server sent them
  teamStatus: "loading", // "loading" | "ready" | "error" – the team comes from the server
  saving: false,         // true while POST /api/team runs (no double submit)
};

// ---------- DOM references ----------
const searchForm = document.querySelector("#searchForm");
const searchButton = searchForm.querySelector("button");
const queryInput = document.querySelector("#query");
const queryError = document.querySelector("#queryError");
const resultEl = document.querySelector("#result");
const addSection = document.querySelector("#addSection");
const addForm = document.querySelector("#addForm");
const addButton = addForm.querySelector("button[type='submit']");
const addStatus = document.querySelector("#addStatus");
const teamEl = document.querySelector("#team");
const teamTitle = document.querySelector("#teamTitle");
const teamSummary = document.querySelector("#teamSummary");
const teamMessage = document.querySelector("#teamMessage");

// ---------- helpers ----------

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

// "Sparky (Pikachu)" or just "Pikachu"
function displayName(member) {
  const name = capitalize(member.name);
  return member.nickname ? `${member.nickname} (${name})` : name;
}

function setAddStatus(message, kind) {
  addStatus.className = kind ? `status ${kind}` : "status";
  addStatus.textContent = message;
}

// ---------- (from Lab 8, TODO 1) the search form ----------

// Returns an error message, or "" when the text is fine.
function validateQuery(query) {
  if (query === "") return "Type a name or a number.";
  if (query.length > 30) return "At most 30 characters.";
  if (!/^[a-z0-9-]+$/.test(query)) return "Use only letters, digits and hyphens (e.g. mr-mime).";
  return "";
}

// PokéAPI names are lower case with hyphens: "  Mr Mime " → "mr-mime"
function normaliseQuery(text) {
  return text.trim().toLowerCase().replace(/\s+/g, "-");
}

function showQueryError(message) {
  queryError.textContent = message;
  queryInput.setAttribute("aria-invalid", message ? "true" : "false");
}

searchForm.addEventListener("submit", (event) => {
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

// ---------- (from Lab 8, TODO 2) fetch one Pokémon ----------

// Returns our Pokémon object, or null when the API answers 404 (no such Pokémon).
// Throws an Error for every other problem (no connection, 500 …).
async function getPokemon(query) {
  const response = await fetch(API_URL + encodeURIComponent(query));
  if (response.status === 404) {
    return null;               // a normal answer: "not found"
  }
  if (!response.ok) {
    throw new Error(`PokéAPI answered with status ${response.status}.`);
  }
  const raw = await response.json();
  return toPokemon(raw);
}

// ---------- (from Lab 8, TODO 3) keep only what we need ----------

// The API answer is big (moves, games, sprites …). We keep a small object –
// it is easier to render and small enough to send to our server.
function toPokemon(raw) {
  // only the six stats we show (the keys come from STAT_LABELS)
  const stats = {};
  raw.stats.forEach((entry) => {
    if (entry.stat.name in STAT_LABELS) {
      stats[entry.stat.name] = entry.base_stat; // e.g. stats["speed"] = 90
    }
  });

  return {
    id: raw.id,
    name: raw.name,
    types: raw.types.map((entry) => entry.type.name), // ["electric"]
    stats,
    // the big picture if there is one, otherwise the small sprite; no picture at all → null
    // (the server accepts only an https address or null)
    image: raw.sprites?.other?.["official-artwork"]?.front_default || raw.sprites?.front_default || null,
    height: raw.height / 10, // decimetres → metres
    weight: raw.weight / 10, // hectograms → kilograms
  };
}

// ---------- (from Lab 8, TODO 4) load and the three states ----------

async function loadPokemon(query) {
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
    // TypeError = no connection; Error("… status 500.") = server problem
    console.error(error);
    state.status = "error";
    state.error = error instanceof TypeError
      ? "Check your internet connection and try again."
      : error.message;
  }
  render();
}

// ---------- (from Lab 8, TODO 5) read and validate the "Add to team" form ----------

function readAddForm() {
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

  if (values.nickname.length > 15) {
    errors.nickname = "The nickname can have at most 15 characters.";
  }
  if (!ROLES.includes(values.role)) {
    errors.role = "Choose a role from the list.";
  }

  // team rules – checked here for fast feedback; the server checks them again (409)
  if (state.team.length >= MAX_TEAM) {
    errors.form = `Your team is full (${MAX_TEAM} of ${MAX_TEAM}). Remove a member first.`;
  } else if (state.team.some((member) => member.id === pokemon.id)) {
    errors.form = `${capitalize(pokemon.name)} is already in your team.`;
  }
  return errors;
}

// ---------- (from Lab 8, TODO 6) show the messages ----------

function showErrors(errors) {
  ["nickname", "role"].forEach((name) => {
    const field = addForm.elements[name];
    document.querySelector(`#error-${name}`).textContent = errors[name] || "";
    field.setAttribute("aria-invalid", errors[name] ? "true" : "false");
  });

  setAddStatus(errors.form || "", errors.form ? "error" : "");

  // focus the first wrong field (keyboard and screen-reader users)
  const first = ["nickname", "role"].find((name) => errors[name]);
  if (first) addForm.elements[first].focus();
}

// A 400 answer: { error, details: { field: message } }.
// nickname and role belong next to their fields; every other message
// (id, name, stats … – not fields of our form) goes into the form message.
function showServerErrors(data) {
  const { nickname, role, ...others } = data?.details ?? {};
  let form = Object.values(others).join(" ");
  if (!form && !nickname && !role) {
    form = data?.error || "The server refused the data.";
  }
  showErrors({ nickname, role, form });
}

// ---------- TODO 6: send a new member to the server ----------

// POST /api/team. Returns { status, data } – the caller decides what each status means.
async function postMember(member) {
  // TODO 6a
  const response = await fetch(TEAM_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // tells the server how to read the body
    body: JSON.stringify(member),
  });
  // every answer of our API is JSON; if not (e.g. a proxy error page), data is null
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { status: response.status, data };
}

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.pokemon === null || state.saving) return;

  // 1. check in the browser first (fast feedback) ...
  const values = readAddForm();
  const errors = validateMember(values, state.pokemon);
  showErrors(errors);
  if (Object.keys(errors).length > 0) return;

  // ...state.pokemon copies all its fields into the new object
  const member = { ...state.pokemon, nickname: values.nickname, role: values.role };

  // 2. ... then the server checks again and decides
  // TODO 6b
  state.saving = true;
  addButton.disabled = true;
  setAddStatus(`Adding ${displayName(member)} to your team…`, "");

  try {
    const { status, data } = await postMember(member);

    if (status === 201) {
      addForm.reset();
      await loadTeam();
      setAddStatus(`${displayName(data ?? member)} joined your team as ${member.role}.`, "ok");
    } else if (status === 400) {
      showServerErrors(data);
    } else if (status === 409) {
      showErrors({ form: data?.error || "This member does not fit into the team." });
      await loadTeam(); // our copy of the team was old
    } else {
      showErrors({ form: `The server could not add the member (status ${status}). Please try again.` });
    }
  } catch (error) {
    // fetch throws only when there is no connection at all
    console.error(error);
    showErrors({ form: SERVER_DOWN });
  } finally {
    state.saving = false;
    addButton.disabled = false;
  }
});

// ---------- TODO 5: load the team from the server ----------

async function loadTeam() {
  // TODO 5: the team on the page is always the server's copy (the single source of truth)
  try {
    const response = await fetch(TEAM_API);
    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }
    const team = await response.json();
    if (!Array.isArray(team)) {
      throw new Error("The server did not send a list.");
    }
    state.team = team;
    state.teamStatus = "ready";
    teamMessage.textContent = ""; // the server answers again – an old problem is solved
  } catch (error) {
    console.error(error);
    state.team = [];
    state.teamStatus = "error";
  }
  render();
}

// ---------- TODO 7: remove a member on the server ----------

// DELETE /api/team/:id – 204 = removed, 404 = already gone (fine for the user)
async function deleteMember(id) {
  // TODO 7a
  const response = await fetch(`${TEAM_API}/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Status ${response.status}`);
  }
}

// ---------- RENDER ----------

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

// The big card of the search result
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
  if (state.status === "idle") {
    resultEl.replaceChildren();
  } else if (state.status === "loading") {
    resultEl.replaceChildren(createEl("p", "loading", `Looking for "${state.query}"…`));
  } else if (state.status === "notfound") {
    resultEl.replaceChildren(createEl("p", "warning box",
      `No Pokémon called "${state.query}" was found. Check the spelling (e.g. mr-mime) or try a number such as 25.`));
  } else if (state.status === "error") {
    resultEl.replaceChildren(createEl("p", "error box", `Could not load data from PokéAPI. ${state.error}`));
  } else {
    resultEl.replaceChildren(createPokemonCard(state.pokemon));
  }

  // no second search while one is running
  searchButton.disabled = state.status === "loading";

  // the add form only makes sense when a Pokémon is shown
  addSection.hidden = state.status !== "done";
}

// ---------- (from Lab 8, TODO 8) the team, remove, summary ----------

function createMemberItem(member) {
  const li = createEl("li", "member");
  const heading = displayName(member);

  const removeButton = createEl("button", "remove", "Remove");
  removeButton.type = "button";
  removeButton.setAttribute("aria-label", `Remove ${heading} from the team`);
  removeButton.addEventListener("click", () => handleRemove(member.id, removeButton));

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
  // TODO 8: the team has its own states – it comes from the server
  if (state.teamStatus === "loading") {
    teamTitle.textContent = "My team";
    teamEl.replaceChildren();
    teamSummary.className = "muted loading";
    teamSummary.textContent = "Loading your team from the server…";
    return;
  }
  if (state.teamStatus === "error") {
    teamTitle.textContent = "My team";
    teamEl.replaceChildren();
    teamSummary.className = "error box";
    teamSummary.textContent =
      "Could not load your team. Start the server (npm run dev) and reload the page.";
    return;
  }

  teamTitle.textContent = `My team (${state.team.length}/${MAX_TEAM})`;
  teamSummary.className = "muted";
  teamEl.replaceChildren(...state.team.map(createMemberItem));

  if (state.team.length === 0) {
    teamSummary.textContent = "Your team is empty. Search a Pokémon and add it.";
    return;
  }
  // every type once: [["grass","poison"],["fire"]] → flat → new Set
  const types = [...new Set(state.team.map((member) => member.types).flat())];
  // strongest = highest total; sort a COPY so the team keeps its order
  const strongest = [...state.team].sort((a, b) => totalStats(b) - totalStats(a))[0];
  teamSummary.textContent = `Types covered (${types.length}): ${types.join(", ")} · `
    + `Strongest: ${displayName(strongest)} with a total of ${totalStats(strongest)}`;
}

async function handleRemove(id, button) {
  // TODO 7b
  button.disabled = true; // no second DELETE while the first one runs
  teamMessage.className = "status";
  teamMessage.textContent = "";
  try {
    await deleteMember(id);
    setAddStatus("", ""); // an old "full team" message is no longer true
    await loadTeam();
  } catch (error) {
    console.error(error);
    // shown in the team section, because the add form is hidden when no Pokémon is shown
    teamMessage.className = "status error";
    teamMessage.textContent = "Could not remove the member – is the server running?";
    button.disabled = false;
  }
}

function render() {
  renderResult();
  renderTeam();
}

// ---------- start ----------
render();
loadTeam();
