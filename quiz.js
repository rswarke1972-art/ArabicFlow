// ===== GLOBAL VARIABLES =====
let allCharacters = [];
let currentQuestion;
let correctAnswer;
let score = 0;
let questionCount = 0;
const ROUND_LIMIT = 10;
let roundEnded = false;

// ===== QUIZ TYPE =====
const quizType = localStorage.getItem("quizType") || "charToSound";

// Set active button style in UI
document.addEventListener("DOMContentLoaded", () => {
  const btnCharToSound = document.getElementById("typeCharToSound");
  const btnSoundToChar = document.getElementById("typeSoundToChar");
  
  if (quizType === "charToSound") {
    if (btnCharToSound) btnCharToSound.classList.add("active");
  } else {
    if (btnSoundToChar) btnSoundToChar.classList.add("active");
  }
});

// ===== LOAD DATA =====
async function loadData() {
  try {
    let res = await fetch("data.json");
    let data = await res.json();

    // Load characters correctly
    allCharacters = data.characters.filter(c => c.char && c.sound);

    if (allCharacters.length === 0) {
      console.error("No characters loaded");
      return;
    }

    startNewRound();

  } catch (err) {
    console.error("Error loading data:", err);
  }
}

// ===== START NEW QUIZ ROUND =====
function startNewRound() {
  score = 0;
  questionCount = 0;
  roundEnded = false;
  document.getElementById("score").innerText = "Score: " + score;
  nextQuestion();
}

// ===== FISHER-YATES SHUFFLE =====
function shuffle(array) {
  let currentIndex = array.length, randomIndex;

  // While there remain elements to shuffle...
  while (currentIndex !== 0) {
    // Pick a remaining element...
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }

  return array;
}

// ===== GENERATE QUESTION =====
function nextQuestion() {
  if (questionCount >= ROUND_LIMIT) {
    endQuizRound();
    return;
  }

  questionCount++;
  document.getElementById("quizProgress").innerText = `Question: ${questionCount}/${ROUND_LIMIT}`;
  document.getElementById("result").innerText = "";
  document.getElementById("nextBtn").style.display = "none";

  // Pick a random character
  currentQuestion = allCharacters[Math.floor(Math.random() * allCharacters.length)];

  let questionDisplay = document.getElementById("questionChar");

  // All 4 forms
  const forms = [
    currentQuestion.isolated,
    currentQuestion.initial,
    currentQuestion.medial,
    currentQuestion.final
  ].filter(f => f && f !== "-");

  const randomForm = forms.length > 0 ? forms[Math.floor(Math.random() * forms.length)] : currentQuestion.char;

  // ===== MODE LOGIC =====
  if (quizType === "charToSound") {
    // Show character form → choose correct transliterated sound
    questionDisplay.innerText = randomForm;
    correctAnswer = currentQuestion.sound;
  } else {
    // Show sound → choose correct character glyph form
    questionDisplay.innerText = currentQuestion.sound;

    const correctForms = [
      currentQuestion.isolated,
      currentQuestion.initial,
      currentQuestion.medial,
      currentQuestion.final
    ].filter(f => f && f !== "-");

    correctAnswer = correctForms.length > 0 ? correctForms[Math.floor(Math.random() * correctForms.length)] : currentQuestion.char;
  }

  // ===== OPTIONS =====
  let options = [correctAnswer];

  while (options.length < 4) {
    let randomObj = allCharacters[Math.floor(Math.random() * allCharacters.length)];

    if (quizType === "charToSound") {
      let value = randomObj.sound;
      if (!options.includes(value)) {
        options.push(value);
      }
    } else {
      const formsList = [
        randomObj.isolated,
        randomObj.initial,
        randomObj.medial,
        randomObj.final
      ].filter(f => f && f !== "-");

      let randomFormOption = formsList.length > 0 ? formsList[Math.floor(Math.random() * formsList.length)] : randomObj.char;

      if (!options.includes(randomFormOption)) {
        options.push(randomFormOption);
      }
    }
  }

  // Shuffle using Fisher-Yates
  shuffle(options);

  let optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  options.forEach(option => {
    let btn = document.createElement("button");
    btn.innerText = option;
    btn.onclick = (e) => checkAnswer(option, e.target);
    optionsDiv.appendChild(btn);
  });
}

// ===== CHECK ANSWER =====
function checkAnswer(selected, selectedBtn) {
  let result = document.getElementById("result");
  const isCorrect = (selected === correctAnswer);

  // Disable all buttons immediately
  document.querySelectorAll("#options button").forEach(btn => {
    btn.disabled = true;
    if (btn.innerText === correctAnswer) {
      btn.classList.add("correct");
    }
  });

  if (isCorrect) {
    score++;
    selectedBtn.classList.add("correct");
    result.innerText = "✅ Correct!";
    result.style.color = "var(--primary-color)";
    
    // Play success note (Web Audio API synthesis)
    playTone(523.25, "sine", 0.15); // C5
    setTimeout(() => playTone(659.25, "sine", 0.2), 100); // E5
    
    // Award XP
    if (typeof addXP === "function") {
      addXP(5);
    }
  } else {
    // Score clamp (lower bound of 0)
    score = Math.max(0, score - 1);
    selectedBtn.classList.add("wrong");
    result.innerText = `❌ Incorrect! Answer is: ${correctAnswer}`;
    result.style.color = "var(--error-color)";
    
    // Play wrong buzz tone
    playTone(220, "sawtooth", 0.35); // A3 buzz
  }

  document.getElementById("score").innerText = "Score: " + score;
  
  // Update action button text
  const nextBtn = document.getElementById("nextBtn");
  if (questionCount >= ROUND_LIMIT) {
    nextBtn.innerText = "Complete Quiz 🏁";
  } else {
    nextBtn.innerText = "Next Question →";
  }
  nextBtn.style.display = "block";
}

// ===== END ROUND SUMMARY =====
function endQuizRound() {
  roundEnded = true;
  
  // Award Badge: First Quiz
  if (typeof unlockBadge === "function") {
    unlockBadge("first_quiz");
  }

  let perfectBonus = 0;
  if (score === ROUND_LIMIT) {
    perfectBonus = 20;
    if (typeof addXP === "function") {
      addXP(perfectBonus); // Perfect score bonus XP!
    }
    // Sound celebration
    playTone(523.25, "sine", 0.1);
    setTimeout(() => playTone(659.25, "sine", 0.1), 100);
    setTimeout(() => playTone(783.99, "sine", 0.15), 200);
    setTimeout(() => playTone(1046.50, "sine", 0.35), 300);
  }

  let optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";
  
  document.getElementById("questionChar").innerText = "🏁";
  document.getElementById("quizProgress").innerText = "Completed!";
  
  let feedbackMsg = `You scored ${score} out of ${ROUND_LIMIT} correct!`;
  if (perfectBonus > 0) {
    feedbackMsg += `<br><span style="color:var(--gold-color);">⭐ Perfect Score Bonus! +20 XP awarded!</span>`;
  }
  
  document.getElementById("result").innerHTML = feedbackMsg;
  document.getElementById("result").style.color = "white";

  // Replace Next button with Restart button
  const nextBtn = document.getElementById("nextBtn");
  nextBtn.innerText = "Play Again 🔄";
  nextBtn.onclick = () => {
    // Restore onclick handler
    nextBtn.onclick = nextQuestion;
    startNewRound();
  };
  nextBtn.style.display = "block";
}

// ===== AUDIO FEEDBACK TONE GENERATOR =====
function playTone(freq, type, duration) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = freq;
    
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    // Smooth fade out
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio failures if blocked
  }
}

// ===== START SYSTEM =====
loadData();