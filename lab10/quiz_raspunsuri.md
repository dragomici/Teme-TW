# Lab 10 – Raspunsuri quiz (Check yourself – slide 11)

Lab 10 nu are un fisier separat cu quiz, deci raspunsurile sunt pentru cele 6 intrebari
"Check yourself" din slide-uri. Mai jos: raspunsul + explicatia (in romana),
apoi aceleasi raspunsuri pe scurt in engleza si germana.

---

## 1. Ce instructiune SQL citeste, schimba, adauga, sterge randuri?

| Actiune | Instructiune | Exemplu |
|---|---|---|
| citeste | `SELECT` | `SELECT id, name FROM team_members WHERE role = ?` |
| schimba | `UPDATE` | `UPDATE team_members SET nickname = ? WHERE id = ?` |
| adauga | `INSERT` | `INSERT INTO team_members (id, name, …) VALUES (?, ?, …)` |
| sterge | `DELETE` | `DELETE FROM team_members WHERE id = ?` |

(Fara `WHERE`, `UPDATE` si `DELETE` se aplica pe **toate** randurile.)

## 2. `WHERE name = '${name}'` cu `x' OR '1'='1` – rezultat? Varianta sigura?

Baza de date primeste:

```sql
WHERE name = 'x' OR '1'='1'
```

Apostroful utilizatorului inchide textul, `OR '1'='1'` este mereu adevarat, iar ultimul `'` (al
programatorului) inchide frumos `'1`. Rezultat: **toate randurile** sunt returnate (de ex. login fara parola).

**Varianta sigura** – un parametru:

```js
db.prepare("SELECT * FROM users WHERE name = ?").get(name);
```

Textul SQL e fix; valoarea merge separat si este doar date – se cauta un nume care este literal `x' OR '1'='1`.

## 3. De ce sunt parametrii mai buni decat stergerea tuturor ghilimelelor?

- **Numerele nu au ghilimele:** in `WHERE id = ${id}`, `1 OR 1=1` merge fara niciun `'`.
- **Datele reale contin ghilimele:** `O'Brien` ar fi refuzat sau ar strica cautarea.
- **Listele de "caractere rele" nu sunt niciodata complete** (comentarii, alte codari, alti operatori).
- Cu parametri valoarea **nu ajunge niciodata in textul SQL**, deci nu poate schimba forma interogarii – indiferent ce contine.

## 4. De ce nu `ORDER BY ?` – si ce in loc?

Parametrii functioneaza **doar pentru valori**, nu pentru nume de tabele sau coloane. `ORDER BY ?` cu
valoarea `"name"` sorteaza dupa textul constant `'name'` (acelasi pentru toate randurile), deci nu sorteaza deloc.
**In loc:** o lista fixa (whitelist) in cod, din care se alege numele coloanei:

```js
const SORT_COLUMNS = { name: "name", added: "added_at" };
const column = SORT_COLUMNS[req.query.sort] ?? "added_at"; // doar text scris de noi
db.prepare(`SELECT … ORDER BY ${column}`).all();
```

## 5. `{ "password": { "$ne": null } }` – cum ocoleste verificarea?

Codul nesigur pune valoarea din body direct in filtru:

```js
users.findOne({ username: req.body.username, password: req.body.password });
```

Daca `password` nu este un text, ci obiectul `{ "$ne": null }`, MongoDB il citeste ca **operator**:
"parola **nu este** null". Asta e adevarat pentru orice utilizator → `findOne` gaseste contul `admin` →
logare **fara parola**. **Solutia:** accepti doar tipul asteptat (`typeof password === "string"`, ca in
`validation.js`) si scapi (escape) textul folosit in `$regex`.

## 6. Ce intra in Git?

| Fisier | In Git? | De ce |
|---|---|---|
| `seed.js` | **Da** | cod – recreeaza echipa de start (`npm run seed`) |
| `team.db` | **Nu** | date, nu cod (`*.db` in `.gitignore`) – se recreeaza cu seed |
| `.env` | **Nu** | configuratie locala, poate contine parole |
| `.env.example` | **Da** | documenteaza variabilele, fara valori secrete |
| `package-lock.json` | **Da** | versiunile exacte instalate |
| `node_modules/` | **Nu** | se recreeaza cu `npm install` |

Inainte de fiecare commit: `git status` – fara `.env`, fara `.db`, fara `node_modules/`.

---

## English

1. Read `SELECT` · change `UPDATE` · add `INSERT` · remove `DELETE` (without `WHERE`, `UPDATE`/`DELETE` hit every row).
2. The database receives `WHERE name = 'x' OR '1'='1'` – always true → **every row** (e.g. a login without a password). Safe: `db.prepare("SELECT * FROM users WHERE name = ?").get(name)` – the SQL text is fixed, the value is only data.
3. Numbers need no quotes (`1 OR 1=1`), real data contains quotes (`O'Brien`), and lists of "bad characters" are never complete. With parameters the value never becomes part of the SQL text.
4. Parameters work only for values, not for column or table names – `ORDER BY ?` sorts by a constant text. Instead: choose the column from a fixed whitelist in the code.
5. The object `{ "$ne": null }` becomes a MongoDB **operator** ("password is not null") → true for any user → logged in without a password. Fix: accept only strings (`typeof password === "string"`), escape text used in `$regex`.
6. In Git: `seed.js`, `.env.example`, `package-lock.json`. Not in Git: `team.db`, `.env`, `node_modules/`.

## Deutsch

1. Lesen `SELECT` · aendern `UPDATE` · hinzufuegen `INSERT` · entfernen `DELETE` (ohne `WHERE` betreffen `UPDATE`/`DELETE` alle Zeilen).
2. Die Datenbank erhaelt `WHERE name = 'x' OR '1'='1'` – immer wahr → **alle Zeilen** (z. B. Login ohne Passwort). Sicher: `db.prepare("SELECT * FROM users WHERE name = ?").get(name)` – der SQL-Text ist fest, der Wert ist nur Daten.
3. Zahlen brauchen keine Anfuehrungszeichen (`1 OR 1=1`), echte Daten enthalten welche (`O'Brien`), und Listen "boeser Zeichen" sind nie vollstaendig. Mit Parametern wird der Wert nie Teil des SQL-Texts.
4. Parameter gibt es nur fuer Werte, nicht fuer Spalten- oder Tabellennamen – `ORDER BY ?` sortiert nach einem konstanten Text. Stattdessen: die Spalte aus einer festen Whitelist im Code waehlen.
5. Das Objekt `{ "$ne": null }` wird zu einem MongoDB-**Operator** ("Passwort ist nicht null") → fuer jeden Benutzer wahr → Login ohne Passwort. Loesung: nur Strings akzeptieren (`typeof password === "string"`), Text fuer `$regex` escapen.
6. In Git: `seed.js`, `.env.example`, `package-lock.json`. Nicht in Git: `team.db`, `.env`, `node_modules/`.
