# Lab 07 – Arrays, Objects, and Dynamic Rendering

**Student:** Dragomir David Ștefan · **Group:** 10LF442 (IAG III) · **Date:** 2026-11-22

## My option and topic
**Option:** A – Top Trumps deck
**Topic:** Cars · Option A: **Category field:** body type (`category`) · **Stats:** power (hp), top speed (km/h), 0–100 km/h (s, **lower** wins)
**Where the values come from:** the manufacturers' published figures for the version named on each card (e.g. "Golf GTI", "XC90 B5"), rounded. They were collected with AI help in November 2026 and are approximate: other engines, model years or optional packs have different numbers.

## What I built

- **`quiz/` (guided):** the Mini Quiz with TODO 1–6. One button per answer is created with `forEach`; after a click the buttons are disabled, the right answer turns green and a wrong click red, and a second click is ignored. "Next question" moves on, and the score is always calculated from `state.choices` with `filter` (never stored). The results page shows "You scored X of 6", the wrongly answered questions with their correct answer (`filter` + `map`), or "Perfect – no mistakes!", and a "Play again" button.
- **`deck/` (homework, Option A):** a Top Trumps deck of **13 cars** in 6 body types (Hatchback, Sedan, Estate, SUV, Coupé, Roadster). Every card is built from `data.js` with `createElement` + `textContent`: emoji, title, body type and all three stats with label and unit (`Object.keys(statInfo)`). The body-type filter and the sort options are generated from the data (`new Set`, `statInfo`). Sorting always works on a copy (`[...visible]`), so `cards` keeps its order. For each stat the **best value comes first** ("highest first", but "lowest first" for 0–100 km/h); equal values are ordered A–Z. The search ignores upper/lower case and extra spaces and shows "No card matches your search." when nothing is found. **Battle:** two different random cars (the second is drawn from the cards without the first) and a random stat; the winner gets a green border and is named, equal values give a draw ("It's a draw – both have 250 km/h!"), and for 0–100 km/h the lower time wins.
- **Bonus (battle score):** `state.wins` counts the wins of every car across battles. A "Most battle wins" ranking (`filter` + `sort` + `map`) appears after the first battle.

**Guided "try it out" (without `quizEl.replaceChildren()`):** the old content is not removed, so every `render()` adds a new copy below it. After the first answer the question was on the page twice (8 answer buttons, the first 4 still clickable); after "Next question" there were 3 question headings and 12 buttons. With the line put back, everything appears once.

## How to run it
Right-click `deck/index.html` (or `quiz/index.html`) → Open with Live Server. No build step, no libraries.

## Known problems / unfinished parts
No known bugs: the Console is empty on both pages, and the code uses no `innerHTML`, no `var` and no inline `onclick`. The car values are rounded and approximate (see above). The emoji pictures look a bit different on Windows, macOS and phones.

## AI usage log (mandatory)

| # | What I asked the AI (short) | What I changed, or what the AI got wrong |
|---|-----------------------------|-------------------------------------------|
| 1 | Claude (Claude Code): solve TODO 1–6 of the guided quiz | Kept the code. The AI added that the "Play again" button gets the focus, like the "Next" button in the starter. |
| 2 | Claude (Claude Code): pick a topic for the deck and write `data.js` with at least 10 cars | Topic cars, 13 cards, 3 stats. The values come from the AI's knowledge of manufacturer data, not from a source checked card by card, so the README says they are approximate. |
| 3 | Claude (Claude Code): solve TODO 1–8 of the deck and the battle-score bonus | The starter hint sorts every stat "highest first", which would put the *slowest* car first for 0–100 km/h. The sort now follows `higherWins` (lowest time first for 0–100) and orders equal values A–Z. The draw message also shows the value. |
| 4 | Claude (Claude Code): test both pages in the browser | 300 random battles: never the same car twice, the winner always matched the rule (incl. `higherWins: false`), 14 draws (mostly cars with 250 km/h). Filter, search, sort and the ranking worked; Console empty. Also ran the "try it out" without `replaceChildren()` (result above). |
| 5 | Claude (Claude Code): explain the answers to the Lab 7 quiz (`quiz_raspunsuri.md`) | Used them to check my own answers to the six questions. |

**One thing I learned in this exercise (in my own words):**
`sort` changes the array itself and returns the same array, so to keep the original order you have to sort a copy (`[...cards]`). I also understood why the page must be built only from the state: if a handler changes just the DOM (e.g. removes an element), the next `render()` draws it again, because the data in the array never changed.
