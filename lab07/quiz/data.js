// The quiz data: an ARRAY of question OBJECTS.
// correct = the index of the right answer in the answers array (starts at 0).
const questions = [
  {
    id: 1,
    topic: "HTML",
    text: "Which element sets the text shown in the browser tab?",
    answers: ["h1", "title", "header", "caption"],
    correct: 1,
  },
  {
    id: 2,
    topic: "CSS",
    text: "Which selector matches every element with class=\"card\"?",
    answers: ["#card", "card", ".card", "*card"],
    correct: 2,
  },
  {
    id: 3,
    topic: "Bootstrap",
    text: "How many columns does one Bootstrap grid row have?",
    answers: ["10", "12", "16", "6"],
    correct: 1,
  },
  {
    id: 4,
    topic: "Links",
    text: "Which attribute value opens a link in a new tab?",
    answers: ["_self", "_new", "_top", "_blank"],
    correct: 3,
  },
  {
    id: 5,
    topic: "JavaScript",
    text: "Which method finds ONE element with a CSS selector?",
    answers: ["document.querySelector", "document.getAll", "document.find", "document.select"],
    correct: 0,
  },
  {
    id: 6,
    topic: "JavaScript",
    text: "Which property inserts text safely, without parsing HTML?",
    answers: ["innerHTML", "outerHTML", "textContent", "htmlText"],
    correct: 2,
  },
];
