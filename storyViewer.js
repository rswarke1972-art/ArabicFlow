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

  const parts = wordObj.word.split(" (");
  const arabic = parts[0];
  const latin = parts[1] ? parts[1].replace(")", "") : "";

  popup.innerHTML = `
    <div style="text-align:center;">
      <h2>${arabic}</h2>
      <p><strong>Sound:</strong> ${latin}</p>
      <p><strong>Meaning:</strong> ${wordObj.meaning || ""}</p>
    </div>
  `;

  popup.style.display = "block";
  popup.style.left = event.pageX + "px";
  popup.style.top = (event.pageY - 40) + "px";
}


// ===== CLOSE POPUP =====
document.addEventListener("click", function(e) {
  if (!e.target.classList.contains("word")) {
    document.getElementById("popup").style.display = "none";
  }
});