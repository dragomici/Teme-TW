// ---------------------------------------------------------------
// Top Trumps deck – Cars (Lab 7, Option A)
// Pattern: STATE -> RENDER -> EVENTS
// Everything is built from data.js (cards + statInfo).
// ---------------------------------------------------------------

// ---------- STATE ----------
const state = {
  query: "",       // text typed in the search box
  category: "all", // selected category, or "all"
  sortBy: "title", // "title" or a key of statInfo
  battle: null,    // null, or { first, second, stat, winner }
  battleCount: 0,  // bonus: how many battles were played
  wins: {},        // bonus: card id -> number of battles won, e.g. { 3: 2, 11: 1 }
};

// ---------- DOM references ----------
const deckEl = document.querySelector("#deck");
const summaryEl = document.querySelector("#summary");
const battleEl = document.querySelector("#battle");
const rankingEl = document.querySelector("#ranking");
const rankingList = document.querySelector("#rankingList");
const searchInput = document.querySelector("#search");
const categorySelect = document.querySelector("#categoryFilter");
const sortSelect = document.querySelector("#sortBy");
const battleButton = document.querySelector("#battleButton");

// ---------- helpers ----------

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// A random element of an array.
function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Fill the category <select> once, from the data – each category only once.
function fillCategoryOptions() {
  // TODO 3: every category only once (Set removes duplicates), sorted A–Z
  const categories = [...new Set(cards.map((card) => card.category))].sort();

  categories.forEach((category) => {
    const option = createEl("option", "", category);
    option.value = category;
    categorySelect.append(option);
  });
}

// Fill the sort <select> with one option per stat (from statInfo, not hard-coded).
function fillSortOptions() {
  // TODO 4: one option per key of statInfo
  Object.keys(statInfo).forEach((key) => {
    const info = statInfo[key];
    const order = info.higherWins ? "highest first" : "lowest first";
    const option = createEl("option", "", `${info.label} (${order})`);
    option.value = key;
    sortSelect.append(option);
  });
}

// Compare two cards by one stat: the BEST value first.
// (for 0–100 km/h the best value is the lowest one)
function compareByStat(a, b, key) {
  const difference = statInfo[key].higherWins ? b[key] - a[key] : a[key] - b[key];
  if (difference !== 0) return difference;
  return a.title.localeCompare(b.title); // equal values: A–Z
}

// The cards that should be visible: filter (category, search) + sort a COPY.
function getVisibleCards() {
  let visible = cards;

  // TODO 5: category filter
  if (state.category !== "all") {
    visible = visible.filter((card) => card.category === state.category);
  }

  // TODO 6: search in the title (not case-sensitive)
  const query = state.query.trim().toLowerCase();
  if (query !== "") {
    visible = visible.filter((card) => card.title.toLowerCase().includes(query));
  }

  // TODO 7: sort a COPY, so the original cards array keeps its order
  if (state.sortBy === "title") {
    visible = [...visible].sort((a, b) => a.title.localeCompare(b.title));
  } else {
    visible = [...visible].sort((a, b) => compareByStat(a, b, state.sortBy));
  }

  return visible;
}

// ---------- RENDER ----------

// One card: an <article> built from one card object.
// highlightStat (optional) marks the stat used in a battle.
function createCardElement(card, highlightStat) {
  const article = createEl("article", "card");

  const emoji = createEl("div", "emoji", card.emoji);
  emoji.setAttribute("aria-hidden", "true"); // decoration only

  // TODO 1: title and category
  const title = createEl("h2", "", card.title);
  const category = createEl("p", "category", card.category);

  const statList = createEl("dl", "stats");

  // TODO 2: one <dt> (label) + <dd> (value and unit) per stat
  Object.keys(statInfo).forEach((key) => {
    const info = statInfo[key];
    const dt = createEl("dt", "", info.label);
    const dd = createEl("dd", "", `${card[key]} ${info.unit}`);

    if (key === state.sortBy || key === highlightStat) {
      dt.classList.add("active");
      dd.classList.add("active");
    }
    statList.append(dt, dd);
  });

  article.append(emoji, title, category, statList);
  return article;
}

function renderDeck() {
  const visible = getVisibleCards();
  deckEl.replaceChildren(...visible.map((card) => createCardElement(card)));
  summaryEl.textContent = `${visible.length} of ${cards.length} cards`;

  if (visible.length === 0) {
    deckEl.append(createEl("p", "muted", "No card matches your search."));
  }
}

function renderBattle() {
  battleEl.replaceChildren();
  if (state.battle === null) return;

  const first = state.battle.first;
  const second = state.battle.second;
  const stat = state.battle.stat;
  const winner = state.battle.winner;
  const info = statInfo[stat];

  const heading = createEl("h2", "", `Battle: ${info.label}`);
  const arena = createEl("div", "arena");
  const firstEl = createCardElement(first, stat);
  const secondEl = createCardElement(second, stat);
  if (winner === first) firstEl.classList.add("winner");
  if (winner === second) secondEl.classList.add("winner");
  arena.append(firstEl, createEl("p", "versus", "vs"), secondEl);

  const result = winner === null
    ? `It's a draw – both have ${first[stat]} ${info.unit}!`
    : `${winner.title} wins with ${winner[stat]} ${info.unit}!`;

  const closeButton = createEl("button", "secondary", "Close battle");
  closeButton.type = "button";
  closeButton.addEventListener("click", handleCloseBattle);

  battleEl.append(heading, arena, createEl("p", "result", result), closeButton);
}

// Bonus: ranking of the cards with the most battle wins.
function renderRanking() {
  rankingEl.hidden = state.battleCount === 0;

  const ranked = cards
    .filter((card) => (state.wins[card.id] || 0) > 0)
    .sort((a, b) => state.wins[b.id] - state.wins[a.id] || a.title.localeCompare(b.title));

  const items = ranked.map((card) => {
    const wins = state.wins[card.id];
    const li = createEl("li", "", `${card.title} – `);
    li.append(createEl("span", "wins", `${wins} ${wins === 1 ? "win" : "wins"}`));
    return li;
  });

  if (items.length === 0) {
    items.push(createEl("li", "muted", "No winner yet – only draws so far."));
  }
  rankingList.replaceChildren(...items);
}

function render() {
  renderBattle();
  renderRanking();
  renderDeck();
}

// ---------- EVENTS ----------

function handleBattle() {
  // TODO 8: the battle
  const first = randomItem(cards);
  const second = randomItem(cards.filter((card) => card.id !== first.id)); // never the same card
  const stat = randomItem(Object.keys(statInfo));

  let winner = null; // null = draw
  if (first[stat] !== second[stat]) {
    const firstIsHigher = first[stat] > second[stat];
    if (statInfo[stat].higherWins) {
      winner = firstIsHigher ? first : second;
    } else {
      winner = firstIsHigher ? second : first; // lower value wins (0–100 km/h)
    }
  }

  state.battle = { first, second, stat, winner };

  // bonus: count the battle and the win
  state.battleCount++;
  if (winner !== null) {
    state.wins[winner.id] = (state.wins[winner.id] || 0) + 1;
  }

  render();
}

function handleCloseBattle() {
  state.battle = null;
  render();
  battleButton.focus();
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

categorySelect.addEventListener("change", () => {
  state.category = categorySelect.value;
  render();
});

sortSelect.addEventListener("change", () => {
  state.sortBy = sortSelect.value;
  render();
});

battleButton.addEventListener("click", handleBattle);

// ---------- start ----------
fillCategoryOptions();
fillSortOptions();
render();
