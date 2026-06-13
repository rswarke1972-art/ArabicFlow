// ===== GLOBAL STORAGE =====
let allWords = [];

// ===== LOAD DATA =====
async function loadData() {
  try {
    let res = await fetch("data.json");
    let data = await res.json();

    let temp = [];

    // ===== CHARACTERS =====
    if (Array.isArray(data.characters)) {
      data.characters.forEach(c => {
        temp.push({
          word: c.char,
          sound: c.sound,
          meaning: c.sound // fallback meaning
        });
      });
    }

    // ===== STORIES (ALL DIALECTS) =====
    if (data.stories) {
      Object.values(data.stories).forEach(dialect => {
        Object.values(dialect).forEach(story => {
          if (Array.isArray(story.content)) {
            story.content.forEach(wordObj => {
              temp.push({
                word: wordObj.word,
                meaning: wordObj.meaning
              });
            });
          }
        });
      });
    }

    // ===== REMOVE DUPLICATES =====
    const uniqueMap = new Map();

    temp.forEach(item => {
      let key = item.word;

      if (key && !uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });

    allWords = Array.from(uniqueMap.values());

    console.log("Total searchable words:", allWords.length);

  } catch (err) {
    console.error("Error loading data:", err);
  }
}

// ===== SEARCH FUNCTION =====
function search() {
  let query = document.getElementById("searchInput").value.toLowerCase().trim();
  let resultsDiv = document.getElementById("results");

  resultsDiv.innerHTML = "";

  if (!query) return;

  let results = allWords.filter(item => {
    return item.meaning && item.meaning.toLowerCase().includes(query);
  });

  if (results.length === 0) {
    resultsDiv.innerHTML = "<p>No results found ❌</p>";
    return;
  }

  results.forEach(item => {
    let div = document.createElement("div");
    div.className = "result-card";

    // 🔥 Highlight matching text
    let highlighted = item.meaning.replace(
      new RegExp(query, "gi"),
      match => `<mark>${match}</mark>`
    );

    div.innerHTML = `
      <h2>${item.word}</h2>
      <p>${highlighted}</p>
    `;

    // Premium Click Behavior
    div.onclick = () => {
      if (item.word) {
        // Separate Arabic from any transliterated parenthetical content if present
        const cleanedArabic = item.word.split(" (")[0];
        document.getElementById("modalWord").innerText = cleanedArabic;
        document.getElementById("modalMeaning").innerHTML = `
          <strong>Transliteration:</strong> ${item.word.includes(" (") ? item.word.match(/\(([^)]+)\)/)[1] : "-"}<br>
          <strong>Meaning:</strong> ${item.meaning}
        `;
        document.getElementById("customModal").style.display = "flex";
      }
    };

    resultsDiv.appendChild(div);
  });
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