# Lab 9 – Raspunsuri quiz (Check Your Understanding / Verstaendnischeck)

Cele doua fisiere (`lab09_quiz.md` si `lab09_quiz_de.md`) contin aceleasi 6 intrebari,
deci raspunsurile sunt aceleasi. Mai jos: raspunsul scurt + explicatia (in romana),
apoi aceleasi raspunsuri pe scurt in engleza si germana.

---

## 1. Folderul care nu intra niciodata in Git

**Raspuns:** `node_modules/`. Dupa clonare se recreeaza cu **`npm install`** (sau `npm ci`).

**De ce:** contine sute de foldere si mii de fisiere instalate de npm, care se pot reface oricand.
Ce trebuie instalat si in ce versiune scrie in `package.json` si `package-lock.json` – **acestea doua
se pun in Git**. `node_modules/` se trece in `.gitignore` **inainte** de primul commit
(apoi verificam cu `git status`).

## 2. Coduri de stare

| Cerere | Cod | De ce |
|---|---|---|
| a) `POST /api/books` cu date valide | **201** Created | s-a creat o resursa noua (+ header `Location`) |
| b) `GET /api/books/999` (nu exista) | **404** Not Found | resursa ceruta nu exista |
| c) `DELETE /api/books/3` (a existat) | **204** No Content | succes, dar raspunsul nu are body |
| d) `POST /api/books` cu `"pages": "many"` | **400** Bad Request | datele sunt gresite (pages trebuie sa fie numar) |
| e) `GET /api/books` | **200** OK | lista, chiar daca e goala (`[]`) |
| f) `POST /api/team` valid, dar echipa are deja 6 | **409** Conflict | datele sunt corecte, dar intra in conflict cu starea serverului |

Diferenta 400 / 409: **400** = datele in sine sunt gresite; **409** = datele sunt bune, dar regula echipei
(max. 6, fara duplicate) nu permite. De aceea serverul **valideaza intai** (400) si abia apoi verifica regulile (409).

## 3. `GET /api/books/12?sort=title`

- `req.params.id` → **`"12"`**
- `req.query.sort` → **`"title"`**

Amandoua sunt de tip **`string`**. Tot ce vine din URL este text – si numarul din cale. Pentru comparatii
cu id-uri numerice trebuie convertit: `Number(req.params.id)` (altfel `12 === "12"` este `false`).
Atentie: un parametru de query repetat (`?sort=a&sort=b`) devine un **array**, de aceea se verifica
`typeof req.query.sort === "string"`.

## 4. De ce verifica si serverul pretul > 0?

Validarea din browser **ajuta utilizatorul** (mesaj rapid langa camp), dar **nu protejeaza datele**:
o cerere poate veni de oriunde – REST Client, `curl`, un script, DevTools, o pagina modificata sau
cu JavaScript oprit. Toate acestea ocolesc formularul. Serverul este singurul loc pe care il controlam,
deci el trebuie sa verifice din nou fiecare camp (tip, interval, lungime) si sa raspunda cu **400**
la date gresite – altfel in "baza de date" ajung preturi negative, texte in loc de numere etc.

## 5. Eroare CORS in browser, dar REST Client merge

- **In browser:** pagina are originea `http://127.0.0.1:5500`, API-ul este pe `http://localhost:3000`.
  Alt port (si `127.0.0.1` ≠ `localhost`) inseamna **alta origine**. Browserul aplica *same-origin policy*:
  trimite cererea (sau intai un *preflight* `OPTIONS`), dar **nu da raspunsul JavaScript-ului** daca serverul
  nu trimite header-ul `Access-Control-Allow-Origin` pentru exact aceasta origine → "blocked by CORS policy".
- **REST Client:** nu este un browser si nu aplica regulile CORS, deci primeste raspunsul normal.
  Serverul a raspuns de fiecare data – doar browserul a retinut raspunsul.

**Rezolvare:** serverul permite originea paginii, de ex.
`app.use(cors({ origin: ["http://127.0.0.1:5500", "http://localhost:5500"] }))`.
CORS **nu este autentificare** – nu protejeaza serverul de cereri din alte programe.

## 6. Un coleg a pus in Git un `.env` cu parola bazei de date

Ce este gresit / ce trebuie facut:

1. **Parola trebuie schimbata imediat** (rotita) – este compromisa. Chiar daca stergem fisierul, ea ramane
   in **istoricul Git** si in toate clonele / fork-urile.
2. **`.env` nu are voie in Git:** il scoatem din repository (`git rm --cached .env`), il adaugam in
   `.gitignore` si facem commit. In Git punem doar **`.env.example`**, cu valori de exemplu, fara secrete.
3. (optional) curatam istoricul (de ex. `git filter-repo`) – dar asta nu inlocuieste schimbarea parolei.

---

## English

1. **`node_modules/`** – recreated with **`npm install`** (or `npm ci`) from `package.json` + `package-lock.json`, which ARE committed. Put it into `.gitignore` before the first commit.
2. a) **201** · b) **404** · c) **204** · d) **400** · e) **200** · f) **409** (the data is valid, but it conflicts with the team: full or duplicate – validate first, then the rules).
3. `req.params.id` = **`"12"`**, `req.query.sort` = **`"title"`** – both are **strings** (everything in the URL is text; use `Number(req.params.id)`; a repeated query parameter becomes an array).
4. Browser validation only helps the user. Requests can come from anywhere (REST Client, curl, DevTools, a modified page, JavaScript turned off) and bypass the form, so the server must check every field again and answer **400**.
5. `127.0.0.1:5500` and `localhost:3000` are different origins. The browser enforces the same-origin policy and withholds the response from the page unless the server sends `Access-Control-Allow-Origin` for that origin. The REST Client is not a browser and does not apply CORS. Fix: `cors({ origin: [...] })` with the exact origins. CORS is not authentication.
6. The password is leaked (it stays in the Git history and in every clone) → **change it immediately**. **`.env` must never be committed** → `git rm --cached .env`, add it to `.gitignore`, commit only `.env.example` with placeholder values (optionally clean the history – that does not replace changing the password).

## Deutsch

1. **`node_modules/`** – wird mit **`npm install`** (oder `npm ci`) aus `package.json` + `package-lock.json` wiederhergestellt; diese beiden werden eingecheckt. Vor dem ersten Commit in `.gitignore` eintragen.
2. a) **201** · b) **404** · c) **204** · d) **400** · e) **200** · f) **409** (die Daten sind gueltig, aber das Team ist voll bzw. hat den Eintrag schon – zuerst validieren, dann die Regeln pruefen).
3. `req.params.id` = **`"12"`**, `req.query.sort` = **`"title"`** – beide sind **Strings** (alles aus der URL ist Text; `Number(req.params.id)` verwenden; ein wiederholter Query-Parameter wird zu einem Array).
4. Die Pruefung im Browser hilft nur dem Benutzer. Anfragen koennen von ueberall kommen (REST Client, curl, DevTools, eine veraenderte Seite, JavaScript aus) und das Formular umgehen – der Server muss jedes Feld erneut pruefen und mit **400** antworten.
5. `127.0.0.1:5500` und `localhost:3000` sind verschiedene Urspruenge (Origins). Der Browser setzt die Same-Origin-Policy durch und gibt die Antwort nicht an die Seite weiter, wenn der Server kein passendes `Access-Control-Allow-Origin` sendet. Der REST Client ist kein Browser und wendet CORS nicht an. Loesung: `cors({ origin: [...] })` mit den genauen Origins. CORS ist keine Authentifizierung.
6. Das Passwort ist offengelegt (es bleibt in der Git-Historie und in jedem Klon) → **sofort aendern**. **`.env` darf nie eingecheckt werden** → `git rm --cached .env`, in `.gitignore` eintragen, nur `.env.example` mit Platzhaltern einchecken (optional die Historie bereinigen – das ersetzt das Aendern des Passworts nicht).
