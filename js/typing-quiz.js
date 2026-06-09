// js/typing-quiz.js

let reviewQueue = [];
let currentItem = null;
let mode = "toArabic"; // "toArabic" or "toEnglish"

function cleanArabicWord(word) {
    return word.replace(/\s*\(.*?\)\s*$/, "").trim();
}

function initQuiz() {
    reviewQueue = SRS.getReviewsDue();
    document.getElementById("stats").innerText = `Reviews Due: ${reviewQueue.length}`;

    if (reviewQueue.length === 0) {
        document.querySelector(".question-box").innerHTML = "<h2>🎉 All Caught Up!</h2><p>You have no reviews due right now.</p>";
        document.getElementById("submitBtn").style.display = "none";
        document.getElementById("answerInput").style.display = "none";
        return;
    }

    loadNextQuestion();
}

function loadNextQuestion() {
    if (reviewQueue.length === 0) {
        initQuiz(); // check if we generated more or finish
        return;
    }

    currentItem = reviewQueue.shift();
    document.getElementById("stats").innerText = `Reviews Due: ${reviewQueue.length + 1}`;

    // Randomize mode
    mode = Math.random() > 0.5 ? "toArabic" : "toEnglish";

    const questionEl = document.getElementById("question");
    const inputEl = document.getElementById("answerInput");
    const hintEl = document.getElementById("directionHint");

    document.getElementById("feedback").innerText = "";
    document.getElementById("srsControls").style.display = "none";
    document.getElementById("submitBtn").style.display = "block";

    inputEl.value = "";
    inputEl.style.display = "block";
    inputEl.disabled = false;
    inputEl.focus();

    if (mode === "toArabic") {
        hintEl.innerHTML = "<span dir='ltr'>Translate to Arabic:</span>";
        questionEl.innerText = currentItem.meaning;
        inputEl.dir = "rtl";
    } else {
        hintEl.innerHTML = "<span dir='ltr'>Translate to English:</span>";
        // Make sure we only show the Arabic part
        questionEl.innerText = cleanArabicWord(currentItem.word);
        inputEl.dir = "ltr";
    }
}

function normalizeArabic(text) {
    return text.replace(/[\u064B-\u065F]/g, '') // Remove harakat
               .replace(/[أإآ]/g, 'ا')         // Normalize alifs
               .replace(/ة/g, 'ه')             // Normalize taa marbuta
               .trim();
}

function checkAnswer() {
    const inputEl = document.getElementById("answerInput");
    const answer = inputEl.value.trim().toLowerCase();

    if (!answer) return;

    let isCorrect = false;
    let expected = "";

    if (mode === "toArabic") {
        expected = cleanArabicWord(currentItem.word);
        // Basic normalization for checking
        isCorrect = normalizeArabic(answer) === normalizeArabic(expected);
    } else {
        expected = currentItem.meaning.toLowerCase().trim();
        // Strict case-insensitive match
        isCorrect = expected === answer;
    }

    const feedbackEl = document.getElementById("feedback");

    inputEl.disabled = true;
    document.getElementById("submitBtn").style.display = "none";
    document.getElementById("srsControls").style.display = "flex";

    if (isCorrect) {
        feedbackEl.innerText = "✅ Correct!";
        feedbackEl.style.color = "#22c55e";
    } else {
        feedbackEl.innerText = `❌ Incorrect. The answer is: ${expected}`;
        feedbackEl.style.color = "#ef4444";
    }
}

function gradeAnswer(grade) {
    SRS.update(currentItem.id, grade);
    loadNextQuestion();
}

// Enter key support
document.getElementById("answerInput").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        checkAnswer();
    }
});

document.addEventListener("DOMContentLoaded", initQuiz);
