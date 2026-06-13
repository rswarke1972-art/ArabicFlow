// ===== GLOBAL VARIABLES =====
let data = {};
let charObj = JSON.parse(localStorage.getItem("character"));

// ===== LOAD DATA =====
fetch("data.json")
  .then(res => res.json())
  .then(json => {
    data = json;
    loadCharacter(charObj);
  });

// ===== LOAD CHARACTER =====
function loadCharacter(charObj) {
  if (!charObj) {
    // Redirect or show fallback if visited directly with no character
    const container = document.querySelector(".viewer-card");
    if (container) {
      container.innerHTML = `
        <h2 style="font-size:20px; color:var(--error-color);">No Character Selected</h2>
        <p style="margin-bottom:20px;">Please go back and select a character from the alphabet list.</p>
        <button onclick="window.location.href='characters.html'" class="primary-btn" style="width:auto; padding:10px 20px;">View Alphabet</button>
      `;
    }
    return;
  }

  // 🔤 Main Character
  document.getElementById("charDisplay").innerText = charObj.char;

  // 🔊 Sound
  document.getElementById("infoDisplay").innerText =
    charObj.sound || "";

  // 🧩 4 FORMS DISPLAY
  document.getElementById("isoChar").innerText = charObj.isolated || "-";
  document.getElementById("initChar").innerText = charObj.initial || "-";
  document.getElementById("medChar").innerText = charObj.medial || "-";
  document.getElementById("finChar").innerText = charObj.final || "-";

  // 📘 Example
  document.getElementById("isoExample").innerHTML =
    `${charObj.examples?.isolated?.word || ""} <br><small>${charObj.examples?.isolated?.meaning || ""}</small>`;

  document.getElementById("initExample").innerHTML =
    `${charObj.examples?.initial?.word || ""} <br><small>${charObj.examples?.initial?.meaning || ""}</small>`;

  document.getElementById("medExample").innerHTML =
    `${charObj.examples?.medial?.word || ""} <br><small>${charObj.examples?.medial?.meaning || ""}</small>`;

  document.getElementById("finExample").innerHTML =
    `${charObj.examples?.final?.word || ""} <br><small>${charObj.examples?.final?.meaning || ""}</small>`;

  // Record visited letter & award XP
  if (typeof recordVisitedLetter === "function") {
    recordVisitedLetter(charObj.char);
  }

  // ✏️ Display Character (Check for legacy element, but wrap safely)
  let svg = document.getElementById("character");
  if (svg) {
    svg.innerHTML = `
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-size="100">
        ${charObj.char}
      </text>
    `;
  }
}

// ===== PLAY SOUND (Arabic TTS) =====
function playSound() {
  if (!charObj || !charObj.char) return;

  // Speak actual Arabic character for correct pronunciation
  const utterance = new SpeechSynthesisUtterance(charObj.char);
  utterance.lang = "ar-SA";

  // Apply rate speed control
  const speedSelect = document.getElementById("speechRate");
  if (speedSelect) {
    utterance.rate = parseFloat(speedSelect.value) || 1.0;
  }

  // Find Arabic voice
  const voices = speechSynthesis.getVoices();
  const arabicVoice = voices.find(v => v.lang.startsWith("ar"));
  const warningEl = document.getElementById("ttsWarning");
  
  if (!arabicVoice) {
    if (warningEl) warningEl.style.display = "block";
  } else {
    if (warningEl) warningEl.style.display = "none";
    utterance.voice = arabicVoice;
  }

  speechSynthesis.speak(utterance);
}

// Ensure voices are loaded for speech synthesis
if (typeof speechSynthesis !== "undefined" && speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = () => {
    // Warm up voices
    speechSynthesis.getVoices();
  };
}