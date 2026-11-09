# Lab 06 – JavaScript Fundamentals, the DOM, and Events

**Student:** Dragomir David Ștefan · **Group:** 10LF442 (IAG III) · **Date:** 2026-11-10

## What I built

- **`weather/` (guided):** the Weather Message Generator. The user picks the weather (Sunny, Rainy, Snowy, Windy, Foggy) and gets a message in a matching colour (orange, blue, grey, green, slate grey). An optional name field puts the name first ("Ana, perfect day for a walk!"); an empty or blank name is ignored. The message updates on the button click and also instantly when the selection changes.
- **`triangle/` (homework):** the Triangle Checker. Three labelled number inputs (`#a`, `#b`, `#c`), a Check button and `#result`. The pure functions `isTriangle`, `rightAngleBetween` and `heronArea` receive numbers and return results; the handler `checkTriangle` reads and converts the inputs with `parseFloat`, calls the functions and writes the result with `textContent`. Decimal comparisons use a tolerance (`Math.abs(x - y) < 1e-9`, relative for large numbers).
- **Bonus:** `.ok` / `.error` classes switched with `classList` (also on the invalid inputs), the Enter key runs the check from any field, and the triangle is classified as equilateral / isosceles / scalene.

All five test rows give the expected result:

| a | b | c | Result on the page |
|---|---|---|---|
| 3 | 4 | 5 | right angle between a and b · area 6.00 |
| 5 | 3 | 4 | right angle between b and c · area 6.00 |
| 2 | 2 | 3 | not right-angled · area 1.98 (isosceles) |
| 1 | 2 | 3 | not a triangle |
| 0.3 | 0.4 | 0.5 | right angle between a and b · area 0.06 |

**Guided step 5 (break it on purpose):** without `defer`, the script runs before `<body>` is parsed, `getElementById` returns `null` and the console shows
`Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')`. With `defer` put back, the console is clean.

## How to run it

Open `weather/index.html` or `triangle/index.html` in a browser (or right-click → Open with Live Server). No build step, no libraries.

## Known problems / unfinished parts

None known. The console is empty on both pages, and the code uses no `var`, no `==`, no `onclick=` and no `prompt(`.

## AI usage log (mandatory)

| # | What I asked the AI (short) | What I changed, or what the AI got wrong |
|---|-----------------------------|-------------------------------------------|
| 1 | Claude (Claude Code): implement guided steps 2–6 of the weather page from the lab slides | Kept the code as it was. A blank name is ignored and the message is replaced on every click (`=`, not `+=`), so it does not pile up. |
| 2 | Claude (Claude Code): implement the Triangle Checker (functions, handler, bonus) and check the five test rows | Kept the code. The AI did not follow the slides exactly: it used a relative tolerance instead of the plain `Math.abs(x - y) < 1e-9`. I kept it, because for very large sides the squares are huge numbers and a fixed `1e-9` is too strict. |
| 3 | Claude (Claude Code): explain the answers to the Lab 6 quiz (`quiz_raspunsuri.md`) | Used the answers to check my own understanding of the six questions. |
| 4 | Claude (Claude Code): run the checks in the browser (step 5 without `defer`, the five triangle rows, the quiz expressions in the console) | Nothing was wrong. Without `defer` the console showed `Cannot read properties of null (reading 'addEventListener')`, and `defer` was put back. All five rows match the table above. In the console, `"3" + "4"` gave `"34"`, `0.1 + 0.2` gave `0.30000000000000004`, and 0.1, 0.2, 0.3 is correctly rejected as "not a triangle". |

**One thing I learned in this exercise (in my own words):**
Whatever you read from an input field is a string, even if it looks like a number, so you have to use `parseFloat` first, otherwise `+` just sticks the text together ("3" + "4" = "34"). I was also surprised that `0.1 + 0.2` is not exactly `0.3` in JavaScript, which is why the triangle check needs a small tolerance: without it, 0.1, 0.2 and 0.3 would count as a triangle.
