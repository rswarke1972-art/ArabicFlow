// ===== GLOBAL STORAGE =====
let allWords = [];

// ===== LOAD DATA =====
async function loadData() {
  try {
    let res = await fetch("data/vocabulary/global.json");
    let data = await res.json();

    allWords = data.vocabulary || [];

    console.log("Total searchable words:", allWords.length);

  } catch (err) {
    console.error("Error loading global vocabulary:", err);
  }
}

// ===== SEARCH FUNCTION =====
function search() {
  let query = document.getElementById("searchInput").value.toLowerCase().trim();
  let resultsDiv = document.getElementById("results");

  resultsDiv.innerHTML = "";

  if (!query) return;

  // Escape special characters in query to prevent ReDoS/errors
  let escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  let results = allWords.filter(item => {
    return item.meaning && item.meaning.toLowerCase().includes(query);
  });

  if (results.length === 0) {
    resultsDiv.innerHTML = "<p>No results found ❌</p>";
    return;
  }

  // Use DocumentFragment for performance
  let fragment = document.createDocumentFragment();

  results.forEach(item => {
    let div = document.createElement("div");
    div.className = "result-card";

    // 🔥 Highlight matching text
    let highlighted = item.meaning.replace(
      new RegExp(escapedQuery, "gi"),
      match => `<mark>${match}</mark>`
    );

    let h2 = document.createElement('h2');
    h2.textContent = item.word;

    let p = document.createElement('p');
    p.innerHTML = highlighted;

    div.appendChild(h2);
    div.appendChild(p);

    // OPTIONAL: click behavior
    div.onclick = () => {
      if (item.word) {
        alert(`${item.word}\n\n${item.meaning}`);
      }
    };

    fragment.appendChild(div);
  });

  resultsDiv.appendChild(fragment);
}

// ===== ENTER KEY SUPPORT =====
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("searchInput").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
      search();
    }
  });

  loadData();
});

// ===== BACK BUTTON =====
function goBack() {
  window.history.back();
}
