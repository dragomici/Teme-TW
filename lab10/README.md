# Lab 10 – Pokédex 3.0: the team in a database

**Student:** Dragomir David Ștefan · **Group:** 10LF442 (IAG III) · **Date:** 2026-12-15 · **Track:** A – SQLite

## What I built
- **`team-server/` (homework, graded):** my own Lab 9 team server (routes, validation and page), with the array in `data/store.js` replaced by a SQLite database (`node:sqlite`, file `data/team.db`). All TODOs 1–6 work: the team survives a restart, requests 1–9 behave exactly as in Lab 9, and requests 10–17 give the expected answers.
  - **TODO 1 – the table** (`data/db.js`): `nickname TEXT NOT NULL DEFAULT ''` with `CHECK (length(nickname) <= 15 AND nickname = trim(nickname))` and `role TEXT NOT NULL` with `CHECK (role IN ('Attacker', 'Defender', 'Support', 'Speedster'))` – the same rules as `validation.js`. The Pokémon id is the `PRIMARY KEY`, so a duplicate is impossible even without the route's check, and `STRICT` refuses values of the wrong type.
  - **TODO 2 – `getAll({ role, q })`**: the security hole is fixed (see below). The search looks in the name and the nickname, case-insensitive (`?q=SHEL` finds *Shelly*), alone or together with `?role=`. `%` and `_` in the search text are escaped (`ESCAPE '\'`), so `?q=%` searches for a real `%` instead of matching every member.
  - **TODO 3–5**: `getById` and `count` (the id from the URL is text → `Number(id)`), `add` (types and stats as JSON text, `added_at = Date.now()` keeps the order, the stored row is read back and returned), `remove` (`result.changes > 0`). Statements whose SQL never changes are prepared once.
  - **TODO 6 – the filter** (`routes/team.js`): `role` must be one of the four roles and `q` a text of at most 40 characters – otherwise `400`, before anything reaches the database. A repeated key (`?role=a&role=b`) gives an array and is refused too; an empty `?q=` means "no search".
  - The page (`public/`) is the one from my Lab 9 – unchanged, only the footer says Lab 10.
- **`injection-demo/` (Part A, not graded):** step 8 done – `/api/search` uses a `?` parameter. Requests 1–4 show the attacks on `/api/search-unsafe` (500 for `'`, the secret product with `OR 1=1`, the admin hash with `UNION`); requests 5–7 on the safe route give *Wireless Mouse*, `[]` and `[]`, and `?q=%27` gives `[]` instead of 500.

**Tests I ran:** requests 1–17 of `requests.http` in order (all as expected), and request 15: server stopped and started again → the same team. Filters: `?role=Support`, `?q=BLAZE` (a nickname), `?role=Support&q=sau` (together), `?q=%` and `?q=_` → `[]`, a `q` of 40 characters → 200, of 41 → 400, `?role=attacker`, `?role=`, `?role=a&role=b`, `?q=a&q=b` → 400. The table on its own (directly with `node:sqlite`, without the JavaScript checks): a nickname of 20 characters, a nickname with spaces around it, role `Boss`, role `attacker`, role `NULL`, a second Pokémon with id 6, a height as text and types that are not JSON are all refused. The page: the seeded team appears, add and remove work, and after a restart of the server and a reload the page shows the same team.

## How to run it
```bash
cd team-server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run seed                # creates data/team.db with Charizard, Squirtle and Snorlax
npm run dev                 # → http://localhost:3000/
```
Node.js 24.15 or newer is needed (`node:sqlite` without a flag). `npm run seed` deletes all members and writes the starter team again. To look inside the database: open `data/team.db` with the VS Code extension *SQLite Viewer* (close and reopen it after a change).

## The security hole in getAll (TODO 2)
The starter glued the user's text into the SQL text (`name LIKE '%${q}%'`). With request 13 (`q = %') OR 1=1 --`) the `'` and `)` closed the text and the bracket early, `OR 1=1` made the condition true for every row and `--` turned the rest into a comment – so instead of `[]` the whole team came back. Request 14 added a fake member `1, 2, 3 …` with `UNION`, and request 17 (`O'Brien`) crashed the query with a 500. Now the SQL text is fixed and only contains `?`; the values travel separately in a params array (`db.prepare(sql).all(...params)`), so SQLite treats them as data: the search looks for a name that literally contains `%') OR 1=1 --`, finds none, and answers `[]`.

## Known problems / unfinished parts
- The "max. 6" rule is only checked in the route, not in the database. Two `POST` requests at exactly the same moment could in theory both pass the check. A duplicate is still impossible (`PRIMARY KEY`) – the second request would then get a 500 instead of a 409.
- SQLite's `LIKE` ignores upper/lower case only for a–z; a nickname with letters such as `Ș` or `Ă` is found only with the same case.
- A change to the table needs `data/team.db` to be deleted and `npm run seed` to be run again (`CREATE TABLE IF NOT EXISTS` does not change an existing table).
- In the Console the browser itself writes `Failed to load resource` for every 4xx answer (e.g. a `409`). That is expected; the page shows its own message.

## My part
- **I used my own Lab 9 server instead of the reference solution** (allowed by the lab sheet): my `routes/team.js`, `validation.js` and the page from Labs 8–9, which is still built on my Lab 8 Team Builder. So the Pokédex I present on 21.12 is one project that grew from Lab 8 to Lab 10.
- **I ran the project on my own laptop (Windows):** `npm install`, `npm run seed`, `npm run dev`, opened `data/team.db` in SQLite Viewer (three members, `types` and `stats` as JSON text), sent requests 1–17 with the REST Client, stopped and restarted the server (the team was still there), and used the page with the real PokéAPI.
- **I checked the Git rules:** `git status` shows no `node_modules/`, no `.env` and no `team.db` – only `.env.example`, `package.json` and `package-lock.json`.

## AI usage log (recommended – not graded)
| # | What I asked the AI (short) | What I changed, or what the AI got wrong |
|---|-----------------------------|-------------------------------------------|
| 1 | Claude: do step 8 of the injection demo and check requests 1–7 | Kept the code. The safe route also answers `[]` for a single `'`, where the unsafe one gives a 500. |
| 2 | Claude: solve TODO 1–6 (Track A – SQLite), starting from my Lab 9 server (I gave it my Lab 9 folder) | My Lab 9 code stays the base (see *My part*). Claude wrote the table rules, the store functions and the filter. Additions to the starter: `nickname = trim(nickname)` in the `CHECK`, `%` and `_` escaped in the search, the fixed statements prepared once, an empty `?q=` treated as "no search". |
| 3 | Claude: show the hole before fixing it, then test | Claude ran requests 13, 14 and 17 against the starter's `getAll` (whole team, a fake member `1,2,3…`, a 500), then all requests 1–17, the restart, the table rules directly in SQLite and the page. I then repeated the main tests myself (see *My part*). |
| 4 | Claude: answers to the "Check yourself" questions (`quiz_raspunsuri.md`) | Used them to check my own answers. |
