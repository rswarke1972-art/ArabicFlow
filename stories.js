// ===== LOAD STORIES =====
const dialect = localStorage.getItem("dialect");

if (!dialect) {
  document.getElementById("storyList").innerHTML = "<p>Select a dialect first</p>";
} else {
  fetch(`data/stories/${dialect}.json`)
    .then(res => res.json())
    .then(data => {

      const container = document.getElementById("storyList");
      container.innerHTML = "";

      const stories = data.stories;

      if (!stories || Object.keys(stories).length === 0) {
        container.innerHTML = "<p>No stories available for this dialect ❌</p>";
        return;
      }

      // ===== DISPLAY STORIES =====
      Object.keys(stories).forEach(key => {
        const story = stories[key];

        const btn = document.createElement("button");
        btn.className = "story-btn";
        btn.innerText = story.title;

        btn.onclick = () => {
          localStorage.setItem("currentStory", key);
          window.location.href = "storyViewer.html";
        };

        container.appendChild(btn);
      });

    })
    .catch(err => {
      console.error("Error loading stories:", err);
    });
}

// ===== BACK BUTTON =====
function goBack() {
  window.history.back();
}
