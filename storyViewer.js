// ===== GLOBAL =====
let currentStoryData = null;

// ===== LOAD STORY =====
const dialect = localStorage.getItem("dialect");
const storyKey = localStorage.getItem("currentStory");

if (dialect && storyKey) {
  fetch(`data/stories/${dialect}.json`)
    .then(res => res.json())
    .then(data => {

      const story = data.stories?.[storyKey];

      if (!story) {
        document.getElementById("storyContainer").innerHTML =
          "<p>Story not found ❌</p>";
        return;
      }

      currentStoryData = story;

      // Set title
      document.getElementById("storyTitle").innerText = story.title;

      // 🔥 Add direction hint
      const hint = document.createElement("p");
      hint.innerText = "← Read from right to left";
      hint.style.opacity = "0.7";
      hint.style.marginTop = "5px";
      hint.style.fontSize = "14px";

      document.getElementById("storyTitle").after(hint);

      const container = document.getElementById("storyContainer");
      container.innerHTML = "";

      // ===== DISPLAY WORDS (ONLY ARABIC) =====
      story.content.forEach(wordObj => {

        const span = document.createElement("span");
        span.className = "word";

        // 🔥 Extract ONLY Arabic (remove latin)
        const arabic = wordObj.word.split(" (")[0];
        span.innerText = arabic;

        span.onclick = (e) => showPopup(e, wordObj);

        container.appendChild(span);
      });

      // Update Progress
      if (window.Progress) {
          Progress.incrementStat("storiesCompleted");
      }

    });
}

// ===== POPUP =====
function showPopup(event, wordObj) {
  const popup = document.getElementById("popup");

  popup.innerHTML = `
    <strong>${wordObj.word}</strong><br>
    ${wordObj.meaning || ""}
  `;

  popup.style.display = "block";

  // 🔥 SCREEN WIDTH
  const screenWidth = window.innerWidth;
  const popupWidth = 200; // adjust if needed

  let left = event.pageX;
  let top = event.pageY - 40;

  // ✅ FIX RIGHT OVERFLOW
  if (left + popupWidth > screenWidth) {
    left = screenWidth - popupWidth - 10;
  }

  // ✅ FIX LEFT EDGE
  if (left < 10) {
    left = 10;
  }

  // APPLY
  popup.style.left = left + "px";
  popup.style.top = top + "px";
}

// ===== CLOSE POPUP =====
document.addEventListener("click", function(e) {
  if (!e.target.classList.contains("word")) {
    document.getElementById("popup").style.display = "none";
  }
});

// ===== ADD VOCAB TO SRS =====
function addStoryVocabToSRS() {
    if (!currentStoryData || !window.SRS) return;

    let addedCount = 0;
    const dialect = localStorage.getItem("dialect") || "msa";

    currentStoryData.content.forEach(wordObj => {
        // Extract plain arabic for cleaner ID mapping
        const plainArabic = wordObj.word.split(" (")[0].trim();
        // Create a unique ID like "msa_يوم"
        const id = `${dialect}_${plainArabic}`;

        if (SRS.addWord(id, wordObj.word, wordObj.meaning, dialect)) {
            addedCount++;
            if (window.Progress) Progress.incrementStat("wordsLearned");
        }
    });

    const btn = document.getElementById("addVocabBtn");
    const status = document.getElementById("vocabStatus");

    btn.style.display = "none";
    status.style.display = "block";

    if (addedCount > 0) {
        status.innerText = `✅ Successfully added ${addedCount} new words to your daily review queue!`;
    } else {
        status.innerText = `✅ All words from this story are already in your review queue.`;
    }
}
