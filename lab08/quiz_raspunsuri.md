# Lab 8 – Raspunsuri quiz (Check Your Understanding / Verstaendnisfragen)

Cele doua fisiere (`lab08_quiz.md` si `lab08_quiz_de.md`) contin aceleasi 6 intrebari,
deci raspunsurile sunt aceleasi. Mai jos: raspunsul scurt + explicatia (in romana),
apoi aceleasi raspunsuri pe scurt in engleza si germana.

---

## 1. Handler de `submit` fara `preventDefault`

```js
form.addEventListener("submit", () => {
  showResult(cityInput.value);
});
```

**Ce se intampla:** `showResult` ruleaza, dar imediat dupa aceea browserul face **trimiterea normala a
formularului**: pagina se **reincarca** (la aceeasi adresa, cu `?city=...` in URL). Rezultatul afisat
dispare dupa o fractiune de secunda, iar tot state-ul din JavaScript se pierde.

**Cum se repara:** handler-ul primeste evenimentul si opreste comportamentul implicit:

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();                 // fara reincarcare
  showResult(cityInput.value.trim());
});
```

(Ascultam `submit` pe formular, nu `click` pe buton, ca sa mearga si cu Enter.)

## 2. `fetch("cards.jsn")` nu ajunge in `catch`

**De ce:** `fetch` respinge Promise-ul (arunca `TypeError`) **doar cand nu exista deloc conexiune**
(retea cazuta, server inexistent etc.). Un fisier inexistent primeste totusi un **raspuns HTTP valid**
de la server – status **404 Not Found**. Pentru `fetch` asta este un succes: Promise-ul se rezolva cu un
obiect `Response` care are `response.ok === false` si `response.status === 404`.

**Ce trebuie verificat:** `response.ok` (sau `response.status`), iar la eroare aruncam noi o eroare:

```js
const response = await fetch("cards.jsn");
if (!response.ok) {
  throw new Error(`Status ${response.status}`); // abia acum ajungem in catch
}
const data = await response.json();
```

## 3. Ordinea literelor

**Raspuns: A, C, B.**

- `loadData()` porneste si afiseaza imediat **A**.
- La `await fetch(...)` functia se **opreste** si returneaza un Promise; codul de dupa apel continua,
  deci se afiseaza **C**.
- Cand raspunsul de la `fetch` soseste, functia continua de dupa `await` si afiseaza **B**.

(Daca `fetch` ar esua, **B** nu s-ar mai afisa deloc, iar Promise-ul lui `loadData()` ar fi respins.)

## 4. `localStorage.setItem("cards", cards)` cu un array de obiecte

**Ce se salveaza:** `localStorage` pastreaza **doar text**, deci array-ul este transformat cu `String()`:
rezulta `"[object Object],[object Object],..."`. Datele s-au pierdut, iar la citire primim acest text,
nu un array.

**Corect:**

```js
// salvare: obiect -> text JSON
localStorage.setItem("cards", JSON.stringify(cards));

// citire: text JSON -> obiect; null daca nu exista nimic salvat
let saved = [];
try {
  saved = JSON.parse(localStorage.getItem("cards")) || [];
} catch (error) {
  saved = []; // text stricat
}
```

## 5. Ce nu are voie niciodata in `localStorage`

**Raspuns: b) tokenul de sesiune si d) parola utilizatorului.**

Orice script care ruleaza pe pagina poate citi `localStorage` (si scripturile terte sau un script injectat
printr-un atac **XSS**). Datele sunt stocate ca text simplu pe disc, nu expira si raman pe dispozitiv
pentru oricine il foloseste. Un token furat permite preluarea contului, iar o parola nu se pastreaza
niciodata in browser (serverul pastreaza doar un hash; tokenurile de sesiune merg in cookie-uri `HttpOnly`).

a) tema (light/dark) si c) orasele favorite nu sunt secrete, deci pot sta in `localStorage`.

## 6. Cele trei stari in afara de "success"

| Stare | Exemplu | De ce conteaza |
|---|---|---|
| **Loading** (se incarca) | "Loading weather…" | O cerere dureaza; fara mesaj pagina pare blocata, iar utilizatorul apasa de mai multe ori. |
| **Empty / not found** (fara rezultat) | "No city called Atlantis was found." | Cererea a mers, dar nu exista date – utilizatorul trebuie sa stie ca problema e cautarea lui (ex. o greseala de scriere), nu aplicatia. |
| **Error** (eroare) | "Could not reach the weather service." | Fara internet sau eroare de server (500): un mesaj prietenos in loc de o pagina goala sau "stricata", ca utilizatorul sa poata incerca din nou. |

In toate cazurile pagina arata ce se intampla si nu ramane niciodata goala sau "inghetata".

---

## English

1. Without `event.preventDefault()` the browser submits the form normally: the page **reloads** (`?city=…` in the URL), the result disappears and the JavaScript state is lost. Fix: `form.addEventListener("submit", (event) => { event.preventDefault(); showResult(cityInput.value.trim()); });`
2. `fetch` only rejects when there is no connection at all. A missing file still gets a valid HTTP answer (404), so the Promise resolves with `response.ok === false`. The code must check `response.ok` (or `response.status`) and throw an error itself.
3. **A, C, B** – `await` pauses `loadData` and returns a Promise, so `console.log("C")` runs first; B is printed when the response arrives.
4. Only text is stored: `String(cards)` → `"[object Object],[object Object],…"` – the data is lost. Save with `localStorage.setItem("cards", JSON.stringify(cards))`, read with `JSON.parse(localStorage.getItem("cards")) || []` inside `try`/`catch`.
5. **b) the session token and d) the password.** Every script on the page can read `localStorage` (one XSS bug exposes everything), it is plain text and never expires. a) and c) are not secret and are fine.
6. **Loading** (the page must not look frozen), **empty / not found** (the request worked but there is no data – tell the user clearly), **error** (no connection or server error – a friendly message instead of an empty or broken page).

## Deutsch

1. Ohne `event.preventDefault()` sendet der Browser das Formular normal ab: die Seite wird **neu geladen** (`?city=…` in der URL), das Ergebnis verschwindet und der Zustand geht verloren. Loesung: `form.addEventListener("submit", (event) => { event.preventDefault(); showResult(cityInput.value.trim()); });`
2. `fetch` lehnt nur ab, wenn es gar keine Verbindung gibt. Eine fehlende Datei bekommt trotzdem eine gueltige HTTP-Antwort (404), das Promise wird mit `response.ok === false` erfuellt. Der Code muss `response.ok` (oder `response.status`) pruefen und selbst einen Fehler werfen.
3. **A, C, B** – `await` pausiert `loadData` und gibt ein Promise zurueck, daher laeuft zuerst `console.log("C")`; B erscheint, wenn die Antwort ankommt.
4. Es wird nur Text gespeichert: `String(cards)` → `"[object Object],[object Object],…"` – die Daten sind verloren. Speichern mit `localStorage.setItem("cards", JSON.stringify(cards))`, lesen mit `JSON.parse(localStorage.getItem("cards")) || []` in `try`/`catch`.
5. **b) das Sitzungs-Token und d) das Passwort.** Jedes Skript auf der Seite kann `localStorage` lesen (ein XSS-Fehler legt alles offen), es ist reiner Text und laeuft nie ab. a) und c) sind nicht geheim und erlaubt.
6. **Laden** (die Seite darf nicht eingefroren wirken), **leer / nicht gefunden** (die Anfrage hat geklappt, aber es gibt keine Daten – klar mitteilen), **Fehler** (keine Verbindung oder Serverfehler – eine freundliche Meldung statt einer leeren oder kaputten Seite).
