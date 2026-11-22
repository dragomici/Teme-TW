# Lab 08 – Forms, Fetch, and Web APIs

**Student:** Dragomir David Ștefan · **Group:** 10LF442 (IAG III) · **Date:** 2026-11-22

## What I built

- **`team/` (homework, graded):** the Pokédex Team Builder on PokéAPI.
  - **Search form:** works with Enter and the button, without a page reload. The text is normalised ("  Mr Mime " → `mr-mime`) and checked by `validateQuery` (empty, more than 30 characters, other characters than a–z, 0–9 and "-"). The message appears next to the field, the input gets `aria-invalid="true"` and the focus, and the message disappears as soon as the text is correct again.
  - **Fetch and states:** `getPokemon` uses `async`/`await` and `encodeURIComponent`. A 404 returns `null`, so the page says *No Pokémon called "atlantis" was found*. Any other `!response.ok` (e.g. 500) and a missing connection give a different, red error message. While loading, *Looking for "pikachu"…* is shown and the Search button is disabled, so the page never looks frozen or empty.
  - **`toPokemon`:** keeps only `id`, `name`, `types`, the six stats, `image`, `height` in metres and `weight` in kilograms (the API sends decimetres and hectograms, so both are divided by 10: Pikachu is 0.4 m and 6 kg). If there is no picture, `image` is `null` and the card shows "No picture".
  - **"Add to team" form:** read with `FormData`. The nickname is optional (at most 15 characters) and the role must be one of the four in the list. A full team (6) and the same Pokémon twice are refused in `validateMember`, not only in the HTML. The messages appear next to the fields with `aria-invalid`, the focus goes to the first wrong field, and after adding, the form is reset and a confirmation is shown.
  - **Team:** drawn from the state. The heading shows the count, e.g. *My team (4/6)*, and every member has a "Remove" button. The summary lists every type once (`map` → `flat` → `new Set`) and the strongest member (highest total, `sort` on a copy).
  - **`localStorage`:** only the team is saved, with `JSON.stringify` / `JSON.parse` inside `try`/`catch`. A missing, broken or changed value (not JSON, not an array, entries without name/stats) gives an empty or cleaned team instead of an error. If saving fails, a message says so.
- **`weather/` (guided, not graded):** Weather Now with TODO 1–8: city form with validation (empty, < 2, > 60 characters), the two Open-Meteo requests, the loading / not found / error states, and favourite cities in `localStorage` that survive a reload. Note: "Atlantis" is now found by the geocoding API (a town in South Africa), so I used a made-up name to test "not found".

**Tests I ran on `team/`:** `atlantis` (not found), `Mr Mime` → mr-mime, `pika@chu` and an empty field (messages), no connection and a 500 answer (error message), a full team (7th member refused), Pikachu twice (refused), the nickname `<b>Hi</b>` (shown as text, no bold), reload (team still there), broken text in `localStorage` (empty team, no error).

## How to run it
Right-click `team/index.html` (or `weather/index.html`) → Open with Live Server. An internet connection is needed for the APIs.

## Known problems / unfinished parts
None known. The Console shows no errors from my code; the only red line is the browser's own `Failed to load resource: 404` when a Pokémon does not exist, which the lab sheet says is expected. The code uses only `textContent`, no `var` and no inline `onclick`.

## AI usage log (recommended – not graded)

| # | What I asked the AI (short) | What I changed, or what the AI got wrong |
|---|-----------------------------|-------------------------------------------|
| 1 | Claude (Claude Code): solve TODO 1–8 of the guided Weather Now app | Kept the code. Testing showed that "Atlantis" is now a real result of the geocoding API (South Africa), so "not found" was tested with an invented name instead. |
| 2 | Claude (Claude Code): solve TODO 1–8 of the Pokédex Team Builder | Kept the code, with three additions to the starter: the Search button is disabled while loading (no double requests), the search message disappears when the input is corrected, and `loadTeam` also drops saved entries that do not look like a team member, so an edited `localStorage` value cannot break the page. |
| 3 | Claude (Claude Code): test both apps in the browser | Ran the test list above. The offline case was simulated in the Console by making `fetch` fail with a `TypeError` (same as DevTools → Offline), and the 500 case with a fake `Response` with status 500. All gave the right message. |
| 4 | Claude (Claude Code): explain the answers to the Lab 8 quiz (`quiz_raspunsuri.md`) | Used them to check my own answers. |

**One thing I learned in this exercise (in my own words):**
`fetch` only fails when there is no connection at all – a 404 or a 500 is still a normal answer, so I have to check `response.ok` myself. And `localStorage` only stores text: without `JSON.stringify` an array of objects becomes `"[object Object]"`, and the data is lost.
