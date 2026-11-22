// ---------------------------------------------------------------
// Mini Quiz – starter
// Pattern: STATE -> RENDER -> EVENTS
// Work through TODO 1 ... TODO 6 in order. Reload after each one.
// ---------------------------------------------------------------

// ---------- STATE: everything the page has to remember ----------
const state = {
  current: 0,     // index of the question on screen
  selected: null, // index of the answer the student clicked, or null
  choices: [],    // the chosen answer index for every question so far
};

// ---------- DOM references ----------
const quizEl = document.querySelector("#quiz");
const progressEl = document.querySelector("#progress");

// ---------- helpers ----------

// Small helper: create an element with a class and a text.
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text; // textContent = safe, never HTML
  return el;
}

// The score is not stored: it is CALCULATED from the state.
function getScore() {
  // TODO 5: count the choices that are equal to the correct answer.
  return state.choices.filter((choice, i) => choice === questions[i].correct).length;
}

// ---------- RENDER: build the page from the state ----------

function renderQuestion() {
  const question = questions[state.current];
  progressEl.textContent = `Question ${state.current + 1} of ${questions.length} · Score: ${getScore()}`;

  const topic = createEl("p", "topic", question.topic);
  const title = createEl("h2", "", question.text);
  const answerList = createEl("div", "answers");

  // TODO 1: one <button class="answer"> per answer
  question.answers.forEach((answer, index) => {
    const button = createEl("button", "answer", answer);
    button.type = "button";
    button.addEventListener("click", () => handleAnswer(index));

    // TODO 3: after an answer, lock the buttons and colour them
    if (state.selected !== null) {
      button.disabled = true;
      if (index === question.correct) {
        button.classList.add("correct");
      } else if (index === state.selected) {
        button.classList.add("wrong");
      }
    }

    answerList.append(button);
  });

  quizEl.append(topic, title, answerList);

  // After an answer: feedback + "Next" button.
  if (state.selected !== null) {
    const isRight = state.selected === question.correct;
    const feedback = createEl("p", isRight ? "feedback ok" : "feedback bad",
      isRight ? "Correct!" : `Wrong – the answer is "${question.answers[question.correct]}".`);

    const isLast = state.current === questions.length - 1;
    const nextButton = createEl("button", "primary", isLast ? "See results" : "Next question");
    nextButton.type = "button";
    nextButton.addEventListener("click", handleNext);

    quizEl.append(feedback, nextButton);
    nextButton.focus();
  }
}

function renderResults() {
  progressEl.textContent = "Finished";

  // TODO 6: show the results
  // a) the score
  const heading = createEl("h2", "", `You scored ${getScore()} of ${questions.length}`);
  quizEl.append(heading);

  // b) the questions answered wrongly
  const wrongQuestions = questions.filter((question, i) => state.choices[i] !== question.correct);

  if (wrongQuestions.length === 0) {
    quizEl.append(createEl("p", "feedback ok", "Perfect – no mistakes!"));
  } else {
    const reviewTitle = createEl("p", "feedback bad", "Questions to review:");
    const reviewList = createEl("ul", "review");
    const items = wrongQuestions.map((question) => {
      const li = createEl("li");
      li.append(
        createEl("strong", "", question.text),
        createEl("span", "", `Correct answer: ${question.answers[question.correct]}`)
      );
      return li;
    });
    reviewList.append(...items);
    quizEl.append(reviewTitle, reviewList);
  }

  // c) play again
  const againButton = createEl("button", "primary", "Play again");
  againButton.type = "button";
  againButton.addEventListener("click", handleRestart);
  quizEl.append(againButton);
  againButton.focus();
}

function render() {
  quizEl.replaceChildren(); // empty the container first – otherwise content is added twice
  if (state.current < questions.length) {
    renderQuestion();
  } else {
    renderResults();
  }
}

// ---------- EVENTS: change the state, then render ----------

function handleAnswer(index) {
  // TODO 2: a question can be answered only once
  if (state.selected !== null) return;

  state.selected = index;
  state.choices.push(index);
  render();
}

function handleNext() {
  // TODO 4: next question
  state.current++;
  state.selected = null;
  render();
}

function handleRestart() {
  state.current = 0;
  state.selected = null;
  state.choices = [];
  render();
}

// ---------- start ----------
render();
