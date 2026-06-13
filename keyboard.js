// ===== KEYBOARD PRACTICE CONTROLLER =====

let allLetters = [];
let targetLetter = "";
let completedCount = 0;
const SESSION_TARGET = 10;
let sessionActive = true;

// Load characters from database
async function initKeyboardPractice() {
  try {
    let res = await fetch("data.json");
    let data = await res.json();
    
    // Filter to valid characters
    allLetters = data.characters.filter(c => c.char);
    
    if (allLetters.length === 0) {
      document.getElementById("targetDisplay").innerText = "❌";
      document.getElementById("keyboardFeedback").innerText = "Failed to load character list.";
      return;
    }
    
    startSession();
  } catch (err) {
    console.error("Failed to load data for keyboard practice:", err);
  }
}

function startSession() {
  completedCount = 0;
  sessionActive = true;
  document.getElementById("sessionProgress").innerText = `Completed: 0/${SESSION_TARGET}`;
  document.getElementById("keyboardFeedback").innerText = "";
  
  const inputField = document.getElementById("keyboardInput");
  inputField.value = "";
  inputField.disabled = false;
  inputField.focus();
  
  pickNextLetter();
}

function pickNextLetter() {
  if (completedCount >= SESSION_TARGET) {
    completeSession();
    return;
  }
  
  const randChar = allLetters[Math.floor(Math.random() * allLetters.length)];
  targetLetter = randChar.char;
  
  const display = document.getElementById("targetDisplay");
  display.innerText = targetLetter;
  display.className = "target-char-display"; // reset animation classes
  
  const inputField = document.getElementById("keyboardInput");
  inputField.value = "";
  inputField.focus();
}

function handleInput(e) {
  if (!sessionActive) return;
  
  const inputVal = e.target.value.trim();
  const display = document.getElementById("targetDisplay");
  const feedback = document.getElementById("keyboardFeedback");
  
  if (inputVal.length === 0) return;
  
  // Compare characters
  // Arabic matching can be slightly sensitive, check if the input contains target
  if (inputVal === targetLetter) {
    // Correct!
    completedCount++;
    document.getElementById("sessionProgress").innerText = `Completed: ${completedCount}/${SESSION_TARGET}`;
    
    // Visual and Audio feedback
    display.className = "target-char-display success-pulse";
    playTone(600, "sine", 0.12);
    
    feedback.innerText = "✨ Excellent!";
    feedback.style.color = "var(--primary-color)";
    
    e.target.value = "";
    
    // Defer picking next letter for smooth visual pulse animation
    setTimeout(pickNextLetter, 450);
  } else {
    // If user typed some other full character, count as error
    if (inputVal.length >= 1) {
      display.className = "target-char-display error-shake";
      playTone(180, "triangle", 0.2);
      
      feedback.innerText = "❌ Keep trying! Check keyboard layout.";
      feedback.style.color = "var(--error-color)";
      
      // Auto clear mismatch so they can type immediately
      setTimeout(() => {
        e.target.value = "";
        display.className = "target-char-display";
      }, 300);
    }
  }
}

function completeSession() {
  sessionActive = false;
  
  const display = document.getElementById("targetDisplay");
  display.innerText = "🎉";
  
  const inputField = document.getElementById("keyboardInput");
  inputField.value = "";
  inputField.disabled = true;
  
  // Award XP
  if (typeof addXP === "function") {
    addXP(15); // reward for completing session
  }
  
  // Fanfare audio
  playTone(523.25, "sine", 0.1);
  setTimeout(() => playTone(659.25, "sine", 0.1), 80);
  setTimeout(() => playTone(783.99, "sine", 0.1), 160);
  setTimeout(() => playTone(1046.50, "sine", 0.35), 240);
  
  const feedback = document.getElementById("keyboardFeedback");
  feedback.innerHTML = `
    <span style="color:var(--gold-color); font-size:18px;">🔥 Practice session completed! +15 XP awarded!</span><br>
    <button onclick="startSession()" class="primary-btn" style="width:auto; margin-top:15px; padding:8px 20px;">Practice Again 🔄</button>
  `;
}

// ===== AUDIO FEEDBACK TONE GENERATOR =====
function playTone(freq, type, duration) {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = freq;
    
    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio failures if blocked
  }
}

// Attach listeners
document.addEventListener("DOMContentLoaded", () => {
  const inputField = document.getElementById("keyboardInput");
  if (inputField) {
    inputField.addEventListener("input", handleInput);
  }
  
  initKeyboardPractice();
});
