// ===== GAMIFICATION ENGINE =====

// Constants
const BADGES = {
  first_quiz: { id: "first_quiz", title: "First Quiz", desc: "Completed your first quiz!", icon: "🏆" },
  learn_10: { id: "learn_10", title: "Learned 10 Letters", desc: "Viewed details of 10 unique letters!", icon: "📚" },
  first_story: { id: "first_story", title: "Read First Story", desc: "Read your first dialect story!", icon: "📖" },
  all_letters: { id: "all_letters", title: "Completed Alphabet", desc: "Explored all 28 Arabic letters!", icon: "👑" }
};

// Calculate level based on XP
function getLevelFromXP(xp) {
  if (xp <= 100) return { level: 1, minXp: 0, maxXp: 100 };
  if (xp <= 250) return { level: 2, minXp: 100, maxXp: 250 };
  if (xp <= 500) return { level: 3, minXp: 250, maxXp: 500 };
  if (xp <= 1000) return { level: 4, minXp: 500, maxXp: 1000 };
  
  // Custom formula for level 5+
  let currentLevel = 4;
  let remainingXp = xp - 1000;
  let xpNeeded = 1000;
  
  while (remainingXp > 0) {
    currentLevel++;
    xpNeeded += 500; // Each level needs 500 XP more
    if (remainingXp <= xpNeeded) {
      return {
        level: currentLevel,
        minXp: xp - remainingXp,
        maxXp: xp - remainingXp + xpNeeded
      };
    }
    remainingXp -= xpNeeded;
  }
  return { level: currentLevel, minXp: xp, maxXp: xp + xpNeeded };
}

// Initializer / Getter
function getGamificationState() {
  let state = JSON.parse(localStorage.getItem("arabicflow_gamification"));
  if (!state) {
    state = {
      xp: 0,
      level: 1,
      streakCount: 0,
      lastVisit: "",
      unlockedBadges: [],
      visitedLetters: [] // Track unique letters read
    };
    localStorage.setItem("arabicflow_gamification", JSON.stringify(state));
  }
  
  // Backwards compatibility for old visited letters stored outside
  if (!state.visitedLetters) {
    state.visitedLetters = [];
    // Migrate
    for (let i = 0; i < localStorage.length; i++) {
      let key = localStorage.key(i);
      if (key.startsWith("visited_")) {
        let charVal = key.replace("visited_", "");
        if (!state.visitedLetters.includes(charVal)) {
          state.visitedLetters.push(charVal);
        }
      }
    }
  }
  return state;
}

// Save state
function saveGamificationState(state) {
  localStorage.setItem("arabicflow_gamification", JSON.stringify(state));
}

// Add XP
function addXP(amount) {
  const state = getGamificationState();
  const oldXp = state.xp;
  state.xp += amount;
  
  const oldLevelInfo = getLevelFromXP(oldXp);
  const newLevelInfo = getLevelFromXP(state.xp);
  
  state.level = newLevelInfo.level;
  saveGamificationState(state);
  
  showToast(`+${amount} XP`, "xp");
  
  if (newLevelInfo.level > oldLevelInfo.level) {
    showLevelUpNotification(newLevelInfo.level);
  }
  
  // Dispatch custom event to update header in real-time if active
  window.dispatchEvent(new Event("gamificationUpdate"));
}

// Update Daily Streak
function updateStreak() {
  const state = getGamificationState();
  const todayStr = new Date().toDateString(); // e.g. "Sat Jun 13 2026"
  
  if (state.lastVisit === todayStr) {
    // Already visited today, do nothing
    return;
  }
  
  if (state.lastVisit === "") {
    // First time visiting
    state.streakCount = 1;
  } else {
    const lastVisitDate = new Date(state.lastVisit);
    const todayDate = new Date(todayStr);
    
    // Difference in milliseconds
    const diffTime = Math.abs(todayDate - lastVisitDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      // Consecutive day!
      state.streakCount += 1;
      showToast(`🔥 Streak continued! ${state.streakCount} days`, "streak");
    } else if (diffDays > 1) {
      // Broke streak, reset
      state.streakCount = 1;
      showToast(`🔥 Streak started! 1 day`, "streak");
    }
  }
  
  state.lastVisit = todayStr;
  saveGamificationState(state);
  window.dispatchEvent(new Event("gamificationUpdate"));
}

// Mark Letter as Visited
function recordVisitedLetter(letterChar) {
  const state = getGamificationState();
  if (!state.visitedLetters.includes(letterChar)) {
    state.visitedLetters.push(letterChar);
    
    // Also save legacy key for compatibility with existing green styling
    localStorage.setItem("visited_" + letterChar, "true");
    
    saveGamificationState(state);
    addXP(10); // +10 XP for viewing a letter
    
    // Badge Check: Learned 10 Letters
    if (state.visitedLetters.length >= 10) {
      unlockBadge("learn_10");
    }
    // Badge Check: Completed Alphabet (28 letters)
    if (state.visitedLetters.length >= 28) {
      unlockBadge("all_letters");
    }
    
    window.dispatchEvent(new Event("gamificationUpdate"));
  }
}

// Unlock Badge
function unlockBadge(badgeId) {
  const state = getGamificationState();
  if (!state.unlockedBadges.includes(badgeId)) {
    state.unlockedBadges.push(badgeId);
    saveGamificationState(state);
    
    const badge = BADGES[badgeId];
    if (badge) {
      showBadgeUnlockNotification(badge);
      addXP(50); // Big bonus for unlocking achievements!
    }
    
    window.dispatchEvent(new Event("gamificationUpdate"));
  }
}

// Toast Notification
function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.position = "fixed";
    container.style.bottom = "20px";
    container.style.left = "50%";
    container.style.transform = "translateX(-50%)";
    container.style.zIndex = "10000";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "10px";
    document.body.appendChild(container);
  }
  
  const toast = document.createElement("div");
  toast.style.background = type === "xp" ? "#0ea5e9" : type === "streak" ? "#f97316" : "#1e293b";
  toast.style.color = "white";
  toast.style.padding = "10px 20px";
  toast.style.borderRadius = "8px";
  toast.style.fontWeight = "bold";
  toast.style.fontSize = "14px";
  toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.5)";
  toast.style.opacity = "0";
  toast.style.transition = "all 0.3s ease";
  toast.style.transform = "translateY(20px)";
  toast.innerText = message;
  
  container.appendChild(toast);
  
  // Animation in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);
  
  // Animation out
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-20px)";
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// Level Up Notification
function showLevelUpNotification(newLevel) {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100vw";
  overlay.style.height = "100vh";
  overlay.style.background = "rgba(15, 23, 42, 0.9)";
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.zIndex = "20000";
  overlay.style.animation = "fadeIn 0.5s ease forwards";
  
  // CSS Animation injection
  if (!document.getElementById("levelup-animations")) {
    const style = document.createElement("style");
    style.id = "levelup-animations";
    style.innerHTML = `
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes scaleUp { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
    `;
    document.head.appendChild(style);
  }
  
  overlay.innerHTML = `
    <div style="text-align: center; padding: 40px; border-radius: 20px; background: #1e293b; border: 2px stroke #22c55e; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: scaleUp 0.4s ease forwards;">
      <div style="font-size: 80px; animation: bounce 1s infinite;">🎉</div>
      <h1 style="color: #22c55e; margin: 10px 0; font-size: 32px;">LEVEL UP!</h1>
      <p style="font-size: 18px; margin-bottom: 20px;">You reached <strong>Level ${newLevel}</strong>!</p>
      <button id="closeLevelUp" style="background: #22c55e; color: black; font-weight: bold; width: 150px; padding: 10px; margin: 10px auto; display: block; border-radius: 8px;">Awesome!</button>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  document.getElementById("closeLevelUp").onclick = () => {
    overlay.style.animation = "fadeIn 0.3s ease reverse forwards";
    setTimeout(() => overlay.remove(), 300);
  };
}

// Badge Unlock Notification
function showBadgeUnlockNotification(badge) {
  const overlay = document.createElement("div");
  overlay.style.position = "fixed";
  overlay.style.top = "0";
  overlay.style.left = "0";
  overlay.style.width = "100vw";
  overlay.style.height = "100vh";
  overlay.style.background = "rgba(15, 23, 42, 0.9)";
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.zIndex = "20000";
  overlay.style.animation = "fadeIn 0.5s ease forwards";
  
  overlay.innerHTML = `
    <div style="text-align: center; padding: 40px; border-radius: 20px; background: #1e293b; border: 2px stroke #eab308; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.6); animation: scaleUp 0.4s ease forwards;">
      <div style="font-size: 80px; margin-bottom: 15px;">${badge.icon}</div>
      <h1 style="color: #eab308; margin: 10px 0; font-size: 28px;">ACHIEVEMENT UNLOCKED!</h1>
      <h2 style="font-size: 22px; margin: 5px 0;">${badge.title}</h2>
      <p style="font-size: 16px; color: #94a3b8; margin-bottom: 20px;">${badge.desc}</p>
      <p style="font-size: 14px; color: #0ea5e9; font-weight: bold; margin-bottom: 20px;">+50 XP Bonus awarded!</p>
      <button id="closeBadge" style="background: #eab308; color: black; font-weight: bold; width: 150px; padding: 10px; margin: 10px auto; display: block; border-radius: 8px;">Excellent!</button>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  document.getElementById("closeBadge").onclick = () => {
    overlay.style.animation = "fadeIn 0.3s ease reverse forwards";
    setTimeout(() => overlay.remove(), 300);
  };
}
