# Lab 7 – Raspunsuri quiz (Check Your Understanding / Verstaendnischeck)

Cele doua fisiere (`lab07_quiz.md` si `lab07_quiz_de.md`) contin aceleasi 6 intrebari,
deci raspunsurile sunt aceleasi. Mai jos: raspunsul scurt + explicatia (in romana),
apoi aceleasi raspunsuri pe scurt in engleza si germana.

```js
const books = [
  { title: "Dune",    pages: 612, rating: 5 },
  { title: "Momo",    pages: 304, rating: 4 },
  { title: "Ulysses", pages: 730, rating: 3 },
];
```

---

## 1. Valoarea expresiilor

| Expresie | Valoare | De ce |
|---|---|---|
| `books[1].title` | `"Momo"` | Indexul incepe de la 0, deci `books[1]` este a doua carte. |
| `books.length` | `3` | Array-ul are 3 obiecte. |
| `books.map((b) => b.pages)` | `[612, 304, 730]` | `map` face un array **nou**, cu cate o valoare (numarul de pagini) pentru fiecare carte. |
| `books.filter((b) => b.pages > 500).length` | `2` | Raman doar Dune (612) si Ulysses (730); Momo (304) nu trece testul. |

## 2. `sort` modifica array-ul original

```js
const sorted = books.sort((a, b) => a.pages - b.pages);
```

**Raspuns:** in **ambele** ordinea este **Momo (304), Dune (612), Ulysses (730)**.

`sort` sorteaza **chiar array-ul pe care este apelat** (nu face o copie) si intoarce acelasi array.
Deci `books` si `sorted` sunt doua nume pentru **acelasi** array (`sorted === books` este `true`),
iar ordinea originala din `books` s-a pierdut. Functia de comparare `a.pages - b.pages` pune numarul
mai mic de pagini primul (crescator).

Daca vrem sa pastram ordinea originala, sortam o copie: `const sorted = [...books].sort(...)`.

## 3. `push` pe un array declarat cu `const`

**Raspuns:** **nu**, nu apare nicio eroare; dupa `push`, `books.length` este `4`.

`const` interzice doar **reatribuirea variabilei** (de ex. `books = []` da
`TypeError: Assignment to constant variable.`). Nu face array-ul imutabil: continutul lui
(elementele, proprietatile obiectelor) se poate modifica liber, iar `push` doar adauga un element
in acelasi array.

## 4. Ordinea pasilor pentru un element nou

1. **creezi elementul** – `document.createElement("li")`
2. **setezi textul** – `li.textContent = "..."`
3. **il inserezi in pagina** – `list.append(li)` (sau `appendChild`)

Elementul exista in memorie dupa pasul 1, dar devine vizibil abia dupa pasul 3.

## 5. Butonul "Delete" care face doar `li.remove()`

**De ce revine elementul:** `render()` goleste containerul si reconstruieste **toata lista din state
(array)**. Handler-ul a sters doar `<li>`-ul din DOM, dar obiectul a ramas in array. La urmatorul
`render()` pagina arata din nou exact ce este in array, deci elementul apare iar. DOM-ul nu este
"sursa adevarului", ci state-ul.

**Ce trebuie sa faca handler-ul:** sa modifice **state-ul**, nu DOM-ul, apoi sa apeleze `render()`:

```js
function handleDelete(id) {
  state.items = state.items.filter((item) => item.id !== id); // scoate elementul din array
  render();                                                     // pagina se redeseneaza din state
}
```

## 6. De ce nu folosim `innerHTML` pentru lista

Textul pus in `innerHTML` este **interpretat ca HTML**. Daca datele contin, de exemplu,
`<img src=x onerror="alert(1)">`, browserul creeaza elementul si **executa codul** – atac **XSS**.
Cu `createElement` + `textContent`, datele sunt afisate mereu ca **text simplu**, chiar daca
contin `<` si `>`. In plus, elementele create cu `createElement` pot primi direct
`addEventListener`, fara HTML construit din stringuri.

---

## English

1. a) `"Momo"` · b) `3` · c) `[612, 304, 730]` · d) `2` (Dune and Ulysses have more than 500 pages).
2. Both: **Momo, Dune, Ulysses**. `sort` sorts the array **in place** and returns the same array, so `sorted === books`. To keep the original order: `[...books].sort(...)`.
3. **No error.** `const` only forbids assigning a new value to the variable (`books = …`); the array itself can still change, so `push` works and `books.length` becomes 4.
4. 1. create the element – `document.createElement("li")` · 2. set its text – `li.textContent = …` · 3. insert it into the page – `list.append(li)`.
5. `render()` rebuilds the list from the array (the state). The item is still in the array, so it is drawn again. The handler should remove the item from the state (`state.items = state.items.filter((item) => item.id !== id)`) and then call `render()`.
6. `innerHTML` parses the text as HTML, so data like `<img src=x onerror=…>` would run as code (XSS). `textContent` always shows plain text, which is safe.

## Deutsch

1. a) `"Momo"` · b) `3` · c) `[612, 304, 730]` · d) `2` (Dune und Ulysses haben mehr als 500 Seiten).
2. In beiden: **Momo, Dune, Ulysses**. `sort` sortiert das Array **selbst** und gibt dasselbe Array zurueck, also `sorted === books`. Um die Reihenfolge zu behalten: `[...books].sort(...)`.
3. **Kein Fehler.** `const` verbietet nur, der Variablen einen neuen Wert zuzuweisen (`books = …`); der Inhalt des Arrays darf sich aendern, `push` funktioniert und `books.length` wird 4.
4. 1. das Element erzeugen – `document.createElement("li")` · 2. den Text setzen – `li.textContent = …` · 3. in die Seite einfuegen – `list.append(li)`.
5. `render()` baut die Liste aus dem Array (dem State) neu auf. Der Eintrag ist noch im Array, also wird er wieder gezeichnet. Der Handler sollte den Eintrag aus dem State entfernen (`state.items = state.items.filter((item) => item.id !== id)`) und dann `render()` aufrufen.
6. `innerHTML` interpretiert den Text als HTML, Daten wie `<img src=x onerror=…>` wuerden als Code ausgefuehrt (XSS). `textContent` zeigt immer reinen Text an und ist sicher.
