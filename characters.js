// ===== GLOBAL DATA =====
let data = {};
let characters = data.characters;

// ===== SAVE SCROLL POSITION =====
window.addEventListener("scroll", () => {
  localStorage.setItem("scrollPosition", window.scrollY);
});

// ===== LOAD DATA =====
fetch("data.json")
  .then(res => res.json())
  .then(json => {
    data = json;

    console.log("Arabic data loaded:", data);

    loadCharacters();
  })
  .catch(err => {
    console.error("Failed to load data.json", err);
  });


// ===== LOAD ALL ARABIC CHARACTERS =====
function loadCharacters() {
  let listDiv = document.getElementById("characterList");
  listDiv.innerHTML = "";

  // Check if characters are defined properly
  if (!data || !data.characters || data.characters.length === 0) {
    listDiv.innerHTML = `<p>No characters found</p>`;
    return;
  }

  data.characters.forEach((charObj, index) => {
    let btn = document.createElement("button");
    btn.className = "char-btn";

    // Show Arabic letter
    btn.innerText = charObj.char;

    btn.onclick = () => {
      localStorage.setItem("character", JSON.stringify(charObj));

      localStorage.setItem("lastIndex", index);
      localStorage.setItem("visited_" + charObj.char, "true");

      window.location.href = "viewer.html"; // detail page
    };

    // ✅ Highlight visited letters by adding class for CSS styling
    if (localStorage.getItem("visited_" + charObj.char)) {
      btn.classList.add("visited");
    }

    listDiv.appendChild(btn);
  });

  restoreScrollPosition();
}


// ===== RESTORE SCROLL POSITION =====
function restoreScrollPosition() {
  setTimeout(() => {
    const lastIndex = localStorage.getItem("lastIndex");

    if (lastIndex !== null) {
      const buttons = document.querySelectorAll(".char-btn");
      const target = buttons[lastIndex];

      if (target) {
        target.scrollIntoView({
          behavior: "auto",
          block: "center"
        });
        return;
      }
    }

    const scrollPosition = localStorage.getItem("scrollPosition");
    if (scrollPosition) {
      window.scrollTo(0, parseInt(scrollPosition));
    }
  }, 100);
}


// ===== BACK BUTTON =====
function goBack() {
  window.history.back();
}