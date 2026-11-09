# Lab 6 – Raspunsuri quiz (Check Your Understanding / Verstaendnischeck)

Cele doua fisiere (`lab06_quiz.md` si `lab06_quiz_de.md`) contin aceleasi 6 intrebari,
deci raspunsurile sunt aceleasi. Mai jos: raspunsul scurt + explicatia (in romana),
apoi aceleasi raspunsuri pe scurt in engleza si germana.

---

## 1. Concatenare vs `parseFloat`

```js
const a = "3";
const b = "4";
console.log(a + b);                         // "34"
console.log(parseFloat(a) + parseFloat(b)); // 7
```

**Raspuns:** in consola apare `34`, apoi `7`.

`a` si `b` sunt stringuri, iar `+` intre doua stringuri inseamna **concatenare**, nu adunare.
`parseFloat` transforma fiecare string in numar (`3` si `4`), asa ca abia a doua linie aduna: `3 + 4 = 7`.
De aceea valorile citite din formulare (`.value`, mereu string) se convertesc imediat dupa citire.

## 2. Legarea functiei `greet` de buton

**Raspuns: b)** `button.addEventListener("click", greet);`

- **a)** `greet()` are paranteze, deci functia se executa **imediat**, la incarcarea scriptului,
  iar la `addEventListener` ajunge rezultatul ei (`undefined`) – click-ul nu mai face nimic.
- **b)** corect: se transmite **functia insasi**, iar browserul o apeleaza la fiecare click.
- **c)** numele evenimentului este `"click"`, nu `"onclick"` (`on...` e doar prefixul atributelor/proprietatilor vechi). Evenimentul `"onclick"` nu exista, deci functia nu se apeleaza niciodata.
- **d)** `button.click` este metoda care *simuleaza* un click; prin atribuire doar o suprascrii, nu inregistrezi niciun listener.

## 3. `==`, `===` si `0.1 + 0.2`

| Expresie | Valoare | De ce |
|---|---|---|
| `5 == "5"` | `true` | `==` converteste tipurile inainte de comparare (`"5"` devine `5`). |
| `5 === "5"` | `false` | `===` compara si tipul: number ≠ string. De aceea folosim mereu `===`. |
| `0.1 + 0.2 === 0.3` | `false` | Numerele zecimale sunt reprezentate binar aproximativ: `0.1 + 0.2` da `0.30000000000000004`. Se compara cu o toleranta: `Math.abs(x - y) < 1e-9`. |

## 4. Script in `<head>` fara `defer`

**Ce merge prost:** browserul executa scriptul **imediat ce il intalneste in `<head>`**, inainte sa fi
citit `<body>`. In acel moment elementul `#msg` nu exista inca, deci `document.getElementById("msg")`
intoarce `null`, iar linia urmatoare da eroare in consola:

```
Uncaught TypeError: Cannot set properties of null (setting 'textContent')
```

Textul "Hello" nu apare.

**Cum se repara:** se adauga `defer`:

```html
<script defer src="script.js"></script>
```

Scriptul se descarca in paralel, dar ruleaza abia dupa ce tot HTML-ul a fost parsat.
(Alternative: `<script>` pus la sfarsitul lui `<body>`, sau codul pus in `DOMContentLoaded`.)

## 5. `let` vs `const`

**Raspuns:** `let total = 0;`

`total` primeste o valoare noua la fiecare pas al buclei (`total = total + price`), deci trebuie sa poata fi
**reatribuita** – asta permite `let`. Cu `const` s-ar obtine `TypeError: Assignment to constant variable.`
`var` nu se mai foloseste (scope de functie, comportament "legacy").
(In schimb `const price` din `for...of` e corect: la fiecare iteratie se creeaza o variabila noua, care nu se modifica.)

## 6. `textContent` vs `innerHTML`

Utilizatorul scrie `<b>Ana</b>`.

- Cu `msgEl.textContent = name` pe pagina apare **exact textul** `<b>Ana</b>`, cu tot cu tag-uri vizibile –
  textul nu este interpretat ca HTML.
- Cu `innerHTML` browserul **parseaza** textul ca HTML, deci apare **Ana** scris ingrosat (bold), fara tag-uri.

De aceea textul introdus de utilizator se afiseaza mereu cu `textContent`: cu `innerHTML` cineva ar putea
introduce cod (de ex. `<img src=x onerror="...">`) care se executa in pagina – atac **XSS**.

---

## English

1. `34` (string concatenation), then `7` (`parseFloat` turns both strings into numbers).
2. **b)** – pass the function itself. a) calls `greet` immediately and passes `undefined`; c) the event is `"click"`, not `"onclick"`; d) only overwrites the `click()` method.
3. `true` (`==` converts types) · `false` (`===` also compares the type) · `false` (`0.1 + 0.2` is `0.30000000000000004`; compare with `Math.abs(x - y) < 1e-9`).
4. The script runs before `<body>` is parsed, so `getElementById("msg")` returns `null` → `TypeError: Cannot set properties of null (setting 'textContent')`. Fix: `<script defer src="script.js"></script>`.
5. `let` – `total` is reassigned in the loop (`const` would throw a `TypeError`); `var` is legacy.
6. `textContent`: the literal text `<b>Ana</b>` (tags visible). `innerHTML`: **Ana** in bold – the input is parsed as HTML (XSS risk).

## Deutsch

1. `34` (Verkettung von Strings), danach `7` (`parseFloat` wandelt beide Strings in Zahlen um).
2. **b)** – die Funktion selbst wird uebergeben. a) ruft `greet` sofort auf und uebergibt `undefined`; c) das Ereignis heisst `"click"`, nicht `"onclick"`; d) ueberschreibt nur die Methode `click()`.
3. `true` (`==` wandelt Typen um) · `false` (`===` vergleicht auch den Typ) · `false` (`0.1 + 0.2` ergibt `0.30000000000000004`; mit `Math.abs(x - y) < 1e-9` vergleichen).
4. Das Skript laeuft, bevor `<body>` geparst ist, daher liefert `getElementById("msg")` `null` → `TypeError: Cannot set properties of null (setting 'textContent')`. Loesung: `<script defer src="script.js"></script>`.
5. `let` – `total` wird in der Schleife neu zugewiesen (`const` wuerde einen `TypeError` ausloesen); `var` ist veraltet.
6. `textContent`: der woertliche Text `<b>Ana</b>` (Tags sichtbar). `innerHTML`: **Ana** fett – die Eingabe wird als HTML interpretiert (XSS-Gefahr).
