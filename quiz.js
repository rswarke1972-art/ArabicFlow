// ===== GLOBAL =====
let allCharacters = [];
let currentQuestion;
let correctAnswer;
let score = 0;

// ===== QUIZ TYPE =====
const quizType = localStorage.getItem("quizType") || "charToSound";

// ===== LOAD DATA =====
async function loadData() {
  try {
    let res = await fetch("data.json");
    let data = await res.json();

    // ✅ Load characters correctly
    allCharacters = data.characters.filter(c => c.char && c.sound);

    if (allCharacters.length === 0) {
      console.error("No characters loaded");
      return;
    }

    nextQuestion();

  } catch (err) {
    console.error("Error loading data:", err);
  }
}

// ===== GENERATE QUESTION =====
function nextQuestion() {
  document.getElementById("result").innerText = "";
  document.getElementById("nextBtn").style.display = "none";

  currentQuestion = allCharacters[Math.floor(Math.random() * allCharacters.length)];

  let questionDisplay = document.getElementById("questionChar");

  // 🔥 ALL 4 FORMS
  const forms = [
    currentQuestion.isolated,
    currentQuestion.initial,
    currentQuestion.medial,
    currentQuestion.final
  ];

  const randomForm = forms[Math.floor(Math.random() * forms.length)];

  // ===== MODE LOGIC =====
  if (quizType === "charToSound") {
    // 👉 Show form → choose sound
    questionDisplay.innerText = randomForm;
    correctAnswer = currentQuestion.sound;

  } else {
    // 👉 Show sound → choose correct FORM
    questionDisplay.innerText = currentQuestion.sound;

    const correctForms = [
      currentQuestion.isolated,
      currentQuestion.initial,
      currentQuestion.medial,
      currentQuestion.final
    ];

    correctAnswer = correctForms[Math.floor(Math.random() * correctForms.length)];
  }

  // ===== OPTIONS =====
  let options = [correctAnswer];

  while (options.length < 4) {
    let randomObj = allCharacters[Math.floor(Math.random() * allCharacters.length)];

    if (quizType === "charToSound") {
      // 🔥 Options = sounds
      let value = randomObj.sound;

      if (!options.includes(value)) {
        options.push(value);
      }

    } else {
      // 🔥 Options = RANDOM FORMS (KEY FIX)
      const forms = [
        randomObj.isolated,
        randomObj.initial,
        randomObj.medial,
        randomObj.final
      ];

      let randomFormOption = forms[Math.floor(Math.random() * forms.length)];

      if (!options.includes(randomFormOption)) {
        options.push(randomFormOption);
      }
    }
  }

  // Shuffle options
  options.sort(() => Math.random() - 0.5);

  let optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  options.forEach(option => {
    let btn = document.createElement("button");
    btn.innerText = option;

    btn.onclick = () => checkAnswer(option);

    optionsDiv.appendChild(btn);
  });
}

// ===== CHECK ANSWER =====
function checkAnswer(selected) {
  let result = document.getElementById("result");

  if (selected === correctAnswer) {
    score++;
    result.innerText = "✅ Correct!";
    result.style.color = "lightgreen";
  } else {
    score--;
    result.innerText = `❌ Wrong! Correct: ${correctAnswer}`;
    result.style.color = "red";
  }

  document.getElementById("score").innerText = "Score: " + score;
  document.getElementById("nextBtn").style.display = "block";

  // Disable buttons
  document.querySelectorAll("#options button").forEach(btn => {
    btn.disabled = true;
  });
}

// ===== START =====
loadData();