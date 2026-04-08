// ===== LOAD STORY =====
fetch("data.json")
  .then(res => res.json())
  .then(data => {

    const dialect = localStorage.getItem("dialect");
    const storyKey = localStorage.getItem("currentStory");

    if (!dialect || !storyKey) return;

    const story = data.stories?.[dialect]?.[storyKey];

    if (!story) {
      document.getElementById("storyContainer").innerHTML =
        "<p>Story not found ❌</p>";
      return;
    }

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

  });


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