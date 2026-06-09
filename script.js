// ===== GLOBAL VARIABLES =====
let data = {};
let charObj = JSON.parse(localStorage.getItem("character"));

// ===== LOAD DATA =====
fetch("data/characters.json")
  .then(res => res.json())
  .then(json => {
    data = json;
    loadCharacter(charObj);
  });

// ===== LOAD CHARACTER =====
function loadCharacter(charObj) {
  if (!charObj) return;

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

// 📘 Example (same for now, later we can customize per form)
document.getElementById("isoExample").innerHTML =
  `${charObj.examples?.isolated?.word || ""} <br><small>${charObj.examples?.isolated?.meaning || ""}</small>`;

document.getElementById("initExample").innerHTML =
  `${charObj.examples?.initial?.word || ""} <br><small>${charObj.examples?.initial?.meaning || ""}</small>`;

document.getElementById("medExample").innerHTML =
  `${charObj.examples?.medial?.word || ""} <br><small>${charObj.examples?.medial?.meaning || ""}</small>`;

document.getElementById("finExample").innerHTML =
  `${charObj.examples?.final?.word || ""} <br><small>${charObj.examples?.final?.meaning || ""}</small>`;



  // ✏️ Display Character (NO stroke system needed)
  let svg = document.getElementById("character");
  svg.innerHTML = `
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-size="100">
      ${charObj.char}
    </text>
  `;
}

// ===== PLAY SOUND (Arabic TTS) =====
function playSound() {
  if (!charObj || !charObj.sound) return;

  if (window.AudioSystem) {
    window.AudioSystem.play(charObj.sound);
  } else {
    // Fallback if audio.js isn't loaded
    const utterance = new SpeechSynthesisUtterance(charObj.sound);
    utterance.lang = "ar-SA";
    speechSynthesis.speak(utterance);
  }
}
