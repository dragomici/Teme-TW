# Lab 9 – Pokédex 2.0: a server for your team

**Student:** Dragomir David Ștefan · **Group:** 10LF442 (IAG III) · **Date:** 2026-12-15

## What I built

- **`team-server/` (homework, graded):** an Express 5 server for the Pokédex team from Lab 8. The team no longer lives in `localStorage` but on the server (`data/store.js`, an array in memory).
  - **`GET /api/team`** → `200` + the array of members, in the order they were added.
  - **`POST /api/team`** → validates first (`validation.js`), then the team rules, then stores:
    - wrong data → `400` with `{ error: "Validation failed", details: { field: message } }` (one message per wrong field, also `nickname` – optional, at most 15 characters after `trim` – and `role` – exactly one of Attacker, Defender, Support, Speedster);
    - correct data, but the team already has 6 members or already has this Pokémon → `409` (*The team is full (6 of 6).* / *Pikachu is already in the team.*). Wrong data with a full team still gives `400`, because validation runs first;
    - otherwise `201` + the stored member + `Location: /api/team/25`. Only the validated object is stored, never `req.body` – unknown fields such as `isAdmin` are dropped, the nickname is trimmed.
  - **`DELETE /api/team/:id`** → `204` without a body, or `404` (*This Pokémon is not in the team.*). The id from the URL is a string, so the store compares with `Number(id)`.
  - Broken JSON → `400`, a body over 100 kB → `413`, any other `/api/…` address → `404` as JSON, other errors → `500` with a generic message (details only in the server log, no stack traces to the client). CORS is allowed only for the origins in `.env` (`CORS_ORIGINS`).
  - **The page** (`public/`, served at `http://localhost:3000/` and also usable with Live Server on port 5500):
    - loads the team with `GET` at start; while loading it shows *Loading your team from the server…*, and if the server is down a red message *Could not load your team. Start the server (npm run dev) and reload the page.*;
    - **Add to team** checks in the browser first (fast feedback), then sends `POST`: `201` → form reset, team reloaded from the server, confirmation in green; `400` → the server's messages for `nickname` / `role` appear next to those fields (with `aria-invalid` and focus), every other message as the form message; `409` → the server's message, and the team is reloaded (the page's copy was old); no connection → *The server is not reachable. Is it running (npm run dev)?*. The button is disabled while the request runs, so a double click cannot send the member twice;
    - **Remove** sends `DELETE`; `204` and `404` (already gone) both reload the team. If the server is down, the message appears in the team section;
    - everything from Lab 8 still works (search with validation, the loading / not found / error states for PokéAPI, summary with types and the strongest member) – only `textContent`, no `localStorage`.
- **`guided/` (Part A, not graded):** `GET /api/hello` (`?name=Ana` → *Hello, Ana!*, without a name → *Hello, world!*) and `GET /api/square/:n` (`/api/square/12` → `{ "n": 12, "square": 144 }`, `/api/square/abc` → `400`).
- **`products-api/` (Part B, not graded):** TODO 1–3: `GET /api/products/:id` with `404`, `store.create` (the server chooses the id), `POST` with validation → `201` + `Location`, or `400` + details.

**Tests I ran on `team-server/`:** all 9 requests in `requests.http` give the expected codes (200, 201, 409, 400, 201, 400, 204, 404, 404); a 7th member → `409`; wrong data with a full team → `400`; nickname of 15 characters → `201`, of 16 → `400`; nickname `null` or a number, role `"attacker"` (wrong case) or missing, an array as body, `image` with `http://`, a decimal id → `400`; no `Content-Type: application/json` → `400`; a body over 100 kB → `413`; `DELETE /api/team/abc` → `404`. CORS: `127.0.0.1:5500` and `localhost:5500` allowed (also the preflight for `POST` and `DELETE`), an unknown origin not. In the browser (from `localhost:3000` and from port 5500): add, duplicate, `409` from the server after a change behind the page's back, `400` details next to the fields, full team, remove, remove of an already removed member, the nickname `<b>Hi</b>` (shown as text), the server stopped (remove, add and reload each show a message).

## How to run it
```bash
cd team-server
npm install
cp .env.example .env     # Windows cmd: copy .env.example .env
npm run dev              # → http://localhost:3000/
```
Node.js 24 (as in the lab) or 26 is needed. With Node 24 the server also starts without a `.env` and uses the defaults (port 3000, Live Server origins); with Node 22, `--watch` stops with `ENOENT … .env` when the file is missing, so create the `.env` first. `guided/` and `products-api/` start the same way (`npm install`, `npm run dev`). Only one server can use port 3000 at a time.

## Known problems / unfinished parts
- The team is kept in memory, so it is empty again after every restart of the server (also when `node --watch` restarts after a change in a file). Lab 10 replaces the inside of `data/store.js` with a database.
- The page calls `http://localhost:3000/api/team`. Opening it as `http://127.0.0.1:3000/` is a different origin from `localhost:3000` and is blocked by CORS – use `http://localhost:3000/` or Live Server.
- In the Console the browser itself writes `Failed to load resource` for every 4xx answer (e.g. a `409` or a `404` from PokéAPI). That is expected; the page shows its own message in each case.

## My part
- **The page is built on my own Lab 8 Team Builder.** Instead of the search part from the Lab 9 starter I used my Lab 8 versions: the search text is normalised (`"  Mr Mime "` → `mr-mime`), the message disappears as soon as the input is correct again, and Search is disabled while a request runs. `toPokemon` keeps only the six stats, and `image` is `null` when there is no picture – which is now also what the server's validation expects. The error message shows the details (no connection / status code), and the summary shows the strongest member with its nickname.
- **I ran the project on my own laptop (Windows):** `npm install` and `npm run dev` in `team-server/`, every request in `requests.http` with the REST Client, and on the page a search with the real PokéAPI, adding a member, a duplicate, removing a member, and the page with the server stopped.
- **I checked the Git rules:** `git status` shows no `node_modules/` and no `.env`, only `.env.example`, `package.json` and `package-lock.json`.

## AI usage log (recommended – not graded)
| # | What I asked the AI (short) | What I changed, or what the AI got wrong |
|---|-----------------------------|-------------------------------------------|
| 1 | Claude: solve TODO 1–3 of `guided/` and of `products-api/` | Kept the code. `/api/hello` also answers *Hello, world!* when `?name=` is empty, and `/api/square/` refuses an empty value (`Number("")` would be 0). |
| 2 | Claude: solve TODO 1–8 of `team-server/`, starting from my Lab 8 solution (I gave it my `TW-LAB8` folder) | My Lab 8 code stays the base of the page (see *My part*). Claude wrote the server routes, the validation of nickname and role and the `fetch` calls to our API. Additions to the starter: the Add button is disabled while the `POST` runs; a nickname that is not a text gets its own message; the error of a failed remove appears in the team section (`#teamMessage`), because the add form is hidden when no Pokémon is shown. |
| 3 | Claude: test the server and the page | Claude ran every request in `requests.http` plus extra cases, and the page from port 3000 and from port 5500 (CORS) with PokéAPI simulated. I then repeated the main tests myself on my laptop, with the real PokéAPI (see *My part*). |
| 4 | Claude: answers to the Lab 9 quiz (`quiz_raspunsuri.md`) | Used them to check my own answers. |
