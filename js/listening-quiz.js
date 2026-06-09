// js/listening-quiz.js

let reviewQueue = [];
let currentItem = null;
let allWords = [];

async function initQuiz() {
    // Load dictionary for distractors
    try {
        let res = await fetch("data/vocabulary/global.json");
        let data = await res.json();
        allWords = data.vocabulary || [];
    } catch (e) {
        console.error("Failed to load global vocabulary", e);
    }

    reviewQueue = SRS.getReviewsDue();
    document.getElementById("stats").innerText = `Reviews Due: ${reviewQueue.length}`;

    if (reviewQueue.length === 0) {
        document.querySelector(".question-box").innerHTML = "<h2>🎉 All Caught Up!</h2><p>You have no reviews due right now.</p>";
        return;
    }

    loadNextQuestion();
}

function loadNextQuestion() {
    if (reviewQueue.length === 0) {
        initQuiz();
        return;
    }

    currentItem = reviewQueue.shift();
    document.getElementById("stats").innerText = `Reviews Due: ${reviewQueue.length + 1}`;

    document.getElementById("feedback").innerText = "";
    document.getElementById("srsControls").style.display = "none";

    generateOptions();
    playCurrentAudio();
}

function cleanArabicWord(word) {
    return word.replace(/\s*\(.*?\)\s*$/, "").trim();
}

function playCurrentAudio() {
    if (currentItem) {
        AudioSystem.play(cleanArabicWord(currentItem.word));
    }
}

function generateOptions() {
    const container = document.getElementById("optionsContainer");
    container.innerHTML = "";

    let options = [currentItem.meaning];

    // Get 3 distractors
    let attempts = 0;
    while (options.length < 4 && attempts < 50 && allWords.length > 0) {
        let randomWord = allWords[Math.floor(Math.random() * allWords.length)];
        if (!options.includes(randomWord.meaning)) {
            options.push(randomWord.meaning);
        }
        attempts++;
    }

    // Shuffle
    options.sort(() => Math.random() - 0.5);

    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(opt, btn);
        container.appendChild(btn);
    });
}

function checkAnswer(selected, btnEl) {
    // Disable all options
    const btns = document.querySelectorAll(".option-btn");
    btns.forEach(b => b.disabled = true);

    const feedbackEl = document.getElementById("feedback");
    document.getElementById("srsControls").style.display = "flex";

    if (selected === currentItem.meaning) {
        btnEl.classList.add("correct");
        feedbackEl.innerText = "✅ Correct!";
        feedbackEl.style.color = "#22c55e";
    } else {
        btnEl.classList.add("wrong");
        // Highlight correct one
        btns.forEach(b => {
            if (b.innerText === currentItem.meaning) b.classList.add("correct");
        });
        feedbackEl.innerText = `❌ The correct answer was: ${currentItem.meaning}`;
        feedbackEl.style.color = "#ef4444";
    }
}

function gradeAnswer(grade) {
    SRS.update(currentItem.id, grade);
    loadNextQuestion();
}

document.addEventListener("DOMContentLoaded", initQuiz);
