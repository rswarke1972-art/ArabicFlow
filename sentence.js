// ===== SENTENCE BUILDER GAME ENGINE =====

// Game state
let sentences = [];
let activeSentences = [];
let currentLevel = 1;
let currentTense = "present";
let currentIndex = 0;
let assembledTokens = [];
let scrambledChoices = [];

// Audio context for synthesizer
let audioCtx = null;

// Initialize sound context on first interaction
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// Low-latency Synthesized Sound Effects
function playSound(type) {
  initAudio();
  if (!audioCtx) return;
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === "click") {
    // Soft click beep
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
    gainNode.gain.setValueAtTime(0.05, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (type === "success") {
    // Joyful ascending arpeggio (C major: C5, E5, G5, C6)
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      const singleOsc = audioCtx.createOscillator();
      const singleGain = audioCtx.createGain();
      singleOsc.connect(singleGain);
      singleGain.connect(audioCtx.destination);
      
      const timeOffset = now + (index * 0.08);
      singleOsc.type = "triangle";
      singleOsc.frequency.setValueAtTime(freq, timeOffset);
      singleGain.gain.setValueAtTime(0.12, timeOffset);
      singleGain.gain.exponentialRampToValueAtTime(0.001, timeOffset + 0.25);
      
      singleOsc.start(timeOffset);
      singleOsc.stop(timeOffset + 0.3);
    });
  } else if (type === "error") {
    // Detuned lower buzz sound
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.3);
    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    
    // Add detuned second oscillator for buzz depth
    const osc2 = audioCtx.createOscillator();
    const gainNode2 = audioCtx.createGain();
    osc2.type = "square";
    osc2.connect(gainNode2);
    gainNode2.connect(audioCtx.destination);
    osc2.frequency.setValueAtTime(154, now);
    osc2.frequency.linearRampToValueAtTime(102, now + 0.3);
    gainNode2.gain.setValueAtTime(0.1, now);
    gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.start(now);
    osc.stop(now + 0.3);
    osc2.start(now);
    osc2.stop(now + 0.3);
  }
}

// ===== DOM ELEMENT REFERENCES =====
const levelTabs = document.getElementById("levelTabs");
const tensePresent = document.getElementById("tensePresent");
const tensePast = document.getElementById("tensePast");
const tenseFuture = document.getElementById("tenseFuture");
const sentenceProgress = document.getElementById("sentenceProgress");
const levelIndicator = document.getElementById("levelIndicator");
const englishPrompt = document.getElementById("englishPrompt");
const levelNameDetail = document.getElementById("levelNameDetail");
const assemblyZone = document.getElementById("assemblyZone");
const wordBank = document.getElementById("wordBank");
const btnClear = document.getElementById("btnClear");
const btnCheck = document.getElementById("btnCheck");
const feedbackPanel = document.getElementById("feedbackPanel");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackText = document.getElementById("feedbackText");
const btnSpeak = document.getElementById("btnSpeak");
const btnNext = document.getElementById("btnNext");

// ===== INITIALIZATION & FETCH =====
document.addEventListener("DOMContentLoaded", () => {
  fetch("data.json")
    .then(res => res.json())
    .then(json => {
      sentences = json.sentences || [];
      console.log("Loaded sentences database:", sentences.length);
      
      setupEventListeners();
      loadActiveSentences();
    })
    .catch(err => {
      console.error("Failed to load sentences data.json", err);
    });
});

// Setup Click/Touch listeners
function setupEventListeners() {
  // Level Tabs
  levelTabs.querySelectorAll(".level-tab").forEach(tab => {
    tab.addEventListener("click", (e) => {
      initAudio();
      playSound("click");
      levelTabs.querySelectorAll(".level-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentLevel = parseInt(tab.dataset.level);
      currentIndex = 0;
      loadActiveSentences();
    });
  });

  // Tense Selector buttons
  const tenseBtns = [tensePresent, tensePast, tenseFuture];
  tenseBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      initAudio();
      playSound("click");
      tenseBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentTense = btn.dataset.tense;
      renderCurrentSentence();
    });
  });

  // Action Buttons
  btnClear.addEventListener("click", () => {
    playSound("click");
    clearAssembly();
  });
  
  btnCheck.addEventListener("click", () => {
    checkAnswer();
  });
  
  btnSpeak.addEventListener("click", () => {
    speakCurrentSentence();
  });
  
  btnNext.addEventListener("click", () => {
    nextSentence();
  });
}

// Filter sentences by current selected level
function loadActiveSentences() {
  activeSentences = sentences.filter(s => s.level === currentLevel);
  renderCurrentSentence();
}

// Shuffle list in-place helper
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Clean string punctuation and white spaces for matching
function cleanStr(str) {
  return str
    .replace(/[؟?.,!]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Render current prompt, word bank, and drop zone
function renderCurrentSentence() {
  if (activeSentences.length === 0) {
    englishPrompt.innerText = "No sentences found for this level.";
    return;
  }

  const sentence = activeSentences[currentIndex];
  const targetTenseObj = sentence.tenses[currentTense];

  // Update UI headers & prompts
  englishPrompt.innerText = targetTenseObj.english;
  sentenceProgress.innerText = `Sentence: ${currentIndex + 1} / ${activeSentences.length}`;
  levelIndicator.innerText = sentence.levelName;
  levelNameDetail.innerText = sentence.levelName;

  // Reset Assembly Area
  assembledTokens = [];
  assemblyZone.innerHTML = "";
  assemblyZone.className = "assembly-zone rtl-content";
  
  // Hide feedback panel
  feedbackPanel.style.display = "none";

  // Build choices list (correct tokens + distractors)
  const correctTokens = targetTenseObj.tokens.map((tok, idx) => ({
    ...tok,
    id: `correct_${idx}`,
    isCorrect: true
  }));

  // Fetch 2 random distractors from other sentences in the SAME difficulty level
  const distractorTokens = [];
  const otherSentences = activeSentences.filter(s => s.id !== sentence.id);
  
  if (otherSentences.length > 0) {
    const allCandidateTokens = [];
    otherSentences.forEach(s => {
      // Pull tokens from the same tense of other sentences
      const tObj = s.tenses[currentTense];
      if (tObj && tObj.tokens) {
        tObj.tokens.forEach(tok => {
          // Avoid duplicate word strings in choices to avoid confusion
          const alreadyInCorrect = correctTokens.some(c => cleanStr(c.word) === cleanStr(tok.word));
          if (!alreadyInCorrect) {
            allCandidateTokens.push(tok);
          }
        });
      }
    });

    // Shuffle and pick 2 distinct distractors
    shuffleArray(allCandidateTokens);
    const addedWords = new Set();
    for (let i = 0; i < allCandidateTokens.length && distractorTokens.length < 2; i++) {
      const candidate = allCandidateTokens[i];
      if (!addedWords.has(cleanStr(candidate.word))) {
        addedWords.add(cleanStr(candidate.word));
        distractorTokens.push({
          ...candidate,
          id: `distractor_${distractorTokens.length}`,
          isCorrect: false
        });
      }
    }
  }

  // Combine and shuffle choices
  scrambledChoices = shuffleArray([...correctTokens, ...distractorTokens]);

  // Render Word Bank Choices
  renderWordBank();
}

// Render choices in Word Bank
function renderWordBank() {
  wordBank.innerHTML = "";
  
  scrambledChoices.forEach(choice => {
    const btn = document.createElement("div");
    btn.className = `word-pill ${choice.type}`;
    btn.innerText = choice.word;
    btn.id = choice.id;

    // Check if this item is already in assembly zone
    const isSelected = assembledTokens.some(item => item.id === choice.id);
    if (isSelected) {
      btn.classList.add("selected-item");
    } else {
      btn.addEventListener("click", () => {
        initAudio();
        playSound("click");
        selectWordChoice(choice);
      });
    }

    wordBank.appendChild(btn);
  });
}

// Add chosen word to Assembly Zone
function selectWordChoice(choice) {
  assembledTokens.push(choice);
  
  // Refresh Word Bank to update selection states
  renderWordBank();
  
  // Render Assembled Zone
  renderAssemblyZone();
}

// Render the dropped word pills in order
function renderAssemblyZone() {
  assemblyZone.innerHTML = "";
  
  if (assembledTokens.length === 0) {
    assemblyZone.innerHTML = `<span style="color: var(--text-muted); font-size: 14px;">Select words from below in order</span>`;
    return;
  }

  assembledTokens.forEach((token, idx) => {
    const pill = document.createElement("div");
    pill.className = `word-pill ${token.type}`;
    pill.innerText = token.word;
    
    // Tap to remove from assembly zone and return to word bank
    pill.addEventListener("click", () => {
      initAudio();
      playSound("click");
      deselectWord(idx);
    });

    assemblyZone.appendChild(pill);
  });
}

// Remove a word pill from Assembly Zone
function deselectWord(index) {
  assembledTokens.splice(index, 1);
  renderAssemblyZone();
  renderWordBank();
}

// Clear all assembled words
function clearAssembly() {
  assembledTokens = [];
  renderAssemblyZone();
  renderWordBank();
  assemblyZone.className = "assembly-zone rtl-content";
  feedbackPanel.style.display = "none";
}

// Validate Assembled sentence sequence
function checkAnswer() {
  if (assembledTokens.length === 0) {
    showToast("Please assemble a sentence first!", "info");
    return;
  }

  const sentence = activeSentences[currentIndex];
  const targetTenseObj = sentence.tenses[currentTense];
  
  const userSentence = assembledTokens.map(t => t.word).join(" ");
  const targetSentence = targetTenseObj.arabic;

  if (cleanStr(userSentence) === cleanStr(targetSentence)) {
    // CORRECT!
    playSound("success");
    assemblyZone.className = "assembly-zone rtl-content correct";
    
    // Calculate and award XP
    addXP(15);

    // Show feedback
    feedbackTitle.innerText = "Excellent! 🎉";
    feedbackText.innerText = `"${targetSentence}" matches: "${targetTenseObj.english}"`;
    feedbackPanel.className = "feedback-panel correct";
    feedbackPanel.style.display = "block";
    
    // Scroll feedback panel into view on mobile
    setTimeout(() => {
      feedbackPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  } else {
    // INCORRECT
    playSound("error");
    assemblyZone.className = "assembly-zone rtl-content incorrect";
    
    // Remove incorrect shake class after animation finishes (400ms)
    setTimeout(() => {
      assemblyZone.classList.remove("incorrect");
    }, 450);
  }
}

// TTS Text-To-Speech Pronunciation
function speakCurrentSentence() {
  const sentence = activeSentences[currentIndex];
  const textToSpeak = sentence.tenses[currentTense].arabic;

  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'ar-SA';
    
    // Try to lock a native Arabic voice
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(voice => voice.lang.startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  } else {
    showToast("TTS not supported in this browser.", "info");
  }
}

// Advance to next sentence
function nextSentence() {
  currentIndex++;
  
  if (currentIndex >= activeSentences.length) {
    // Finished all sentences in the current level!
    if (currentLevel < 5) {
      // Auto-advance to next level
      const nextLvl = currentLevel + 1;
      showToast(`🎉 Completed Level ${currentLevel}! Advancing to Level ${nextLvl}...`, "streak");
      
      // Update active level tab indicator
      const nextTab = levelTabs.querySelector(`[data-level="${nextLvl}"]`);
      if (nextTab) {
        levelTabs.querySelectorAll(".level-tab").forEach(t => t.classList.remove("active"));
        nextTab.classList.add("active");
      }
      
      currentLevel = nextLvl;
      currentIndex = 0;
      loadActiveSentences();
    } else {
      // Completed all levels!
      showToast("👑 Outstanding! You completed all difficulty levels of Sentence Builder!", "streak");
      currentIndex = 0; // Wrap around to level 1 index 0
      currentLevel = 1;
      const firstTab = levelTabs.querySelector(`[data-level="1"]`);
      if (firstTab) {
        levelTabs.querySelectorAll(".level-tab").forEach(t => t.classList.remove("active"));
        firstTab.classList.add("active");
      }
      loadActiveSentences();
    }
  } else {
    // Normal next sentence loading
    renderCurrentSentence();
  }
}

// Trigger voices load (Chrome requires this async initialization)
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}
