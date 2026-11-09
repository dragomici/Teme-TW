// Triangle Checker
//
// Read three positive numbers a, b, c and determine:
// 1. whether they can be the sides of a triangle
//    (a + b > c, a + c > b and b + c > a)
// 2. if yes: whether it is a right triangle, and which sides form the right angle
// 3. the area, using Heron's formula:
//    p = (a + b + c) / 2,  area = √( p (p − a) (p − b) (p − c) )

const sideInputs = {
  a: document.getElementById("a"),
  b: document.getElementById("b"),
  c: document.getElementById("c"),
};
const checkButton = document.getElementById("checkButton");
const resultEl = document.getElementById("result");

// Decimal numbers are not exact (0.1 + 0.2 !== 0.3), so we compare with a
// small tolerance. It is relative, so it also works for large sides.
const TOLERANCE = 1e-9;

function nearlyEqual(x, y) {
  return Math.abs(x - y) < TOLERANCE * Math.max(1, Math.abs(x), Math.abs(y));
}

// --- Pure functions: they only calculate, they do not touch the page ---------

// Each side must be strictly shorter than the sum of the other two.
// "Almost equal" counts as equal, so 0.1, 0.2, 0.3 is not a triangle.
function isTriangle(a, b, c) {
  const longerThan = (sum, side) => sum > side && !nearlyEqual(sum, side);
  return longerThan(a + b, c) && longerThan(a + c, b) && longerThan(b + c, a);
}

// Returns "a and b" if the right angle is between a and b (c is the hypotenuse),
// "a and c" or "b and c" in the other two cases, or null if there is no right angle.
function rightAngleBetween(a, b, c) {
  if (nearlyEqual(a ** 2 + b ** 2, c ** 2)) {
    return "a and b";
  }
  if (nearlyEqual(a ** 2 + c ** 2, b ** 2)) {
    return "a and c";
  }
  if (nearlyEqual(b ** 2 + c ** 2, a ** 2)) {
    return "b and c";
  }
  return null;
}

function heronArea(a, b, c) {
  const p = (a + b + c) / 2;
  // Math.max protects against a tiny negative value caused by rounding
  return Math.sqrt(Math.max(0, p * (p - a) * (p - b) * (p - c)));
}

// Bonus: equilateral / isosceles / scalene
function triangleKind(a, b, c) {
  const ab = nearlyEqual(a, b);
  const bc = nearlyEqual(b, c);
  const ac = nearlyEqual(a, c);
  if (ab && bc) {
    return "equilateral";
  }
  if (ab || bc || ac) {
    return "isosceles";
  }
  return "scalene";
}

// --- Page helpers -------------------------------------------------------------

// Reads one input and converts it right away. Returns NaN if it is not valid.
function readSide(input) {
  const value = parseFloat(input.value);
  return Number.isFinite(value) && value > 0 ? value : NaN;
}

// Writes the message with textContent (never innerHTML) and switches the class.
function showResult(lines, isOk) {
  resultEl.textContent = lines.join("\n");
  resultEl.classList.toggle("ok", isOk);
  resultEl.classList.toggle("error", !isOk);
}

// --- Event handler: reads the inputs, calls the functions, shows the result --

function checkTriangle() {
  // 1. Read the values inside the handler and convert them with parseFloat()
  const a = readSide(sideInputs.a);
  const b = readSide(sideInputs.b);
  const c = readSide(sideInputs.c);

  // Mark every invalid field (bonus: .error class), then stop
  const sides = { a, b, c };
  const invalidSides = ["a", "b", "c"].filter((name) => Number.isNaN(sides[name]));
  for (const name of ["a", "b", "c"]) {
    const isInvalid = invalidSides.includes(name);
    sideInputs[name].classList.toggle("error", isInvalid);
    sideInputs[name].setAttribute("aria-invalid", String(isInvalid));
  }

  if (invalidSides.length > 0) {
    const message = invalidSides.length === 1
      ? "Side " + invalidSides[0] + " must be a positive number."
      : "Sides " + invalidSides.join(", ") + " must be positive numbers.";
    showResult([message], false);
    sideInputs[invalidSides[0]].focus();
    return;
  }

  // 2. Call the pure functions
  if (!isTriangle(a, b, c)) {
    showResult([
      a + ", " + b + " and " + c + " are not the sides of a triangle.",
      "Each side must be shorter than the sum of the other two.",
    ], false);
    return;
  }

  const rightAngle = rightAngleBetween(a, b, c);
  const area = heronArea(a, b, c);

  // 3. Build the message and show it
  const lines = ["It is a triangle (" + triangleKind(a, b, c) + ")."];
  if (rightAngle === null) {
    lines.push("It is not right-angled.");
  } else {
    lines.push("It is right-angled: the right angle is between sides " + rightAngle + ".");
  }
  lines.push("Area (Heron's formula): " + area.toFixed(2));

  showResult(lines, true);
}

checkButton.addEventListener("click", checkTriangle);

// Bonus: Enter in any of the three fields runs the check
for (const input of Object.values(sideInputs)) {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      checkTriangle();
    }
  });
}
