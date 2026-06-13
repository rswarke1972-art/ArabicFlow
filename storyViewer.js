// ===== GLOBAL DIALECT DICTIONARY =====
const DIALECT_EXPLANATIONS = {
  egyptian: [
    { phrase: "الصبح (el-sobh)", msa: "الصباح (al-sabah)", desc: "Egyptian pronunciation for 'morning'." },
    { phrase: "صحى (saHa)", msa: "استيقظ (istayqaza)", desc: "Egyptian word for 'woke up'." },
    { phrase: "بدري (badri)", msa: "مبكراً (mubakkiran)", desc: "Means 'early'. Also used in Levantine." },
    { phrase: "وشه (wishshu)", msa: "وجهه (wajhahu)", desc: "Egyptian colloquial form for 'his face'." },
    { phrase: "هدومه (huduumuh)", msa: "ملابسه (malabisuhu)", desc: "Colloquial Egyptian for 'his clothes'." },
    { phrase: "فطار (fataar)", msa: "فطور (futur)", desc: "Egyptian pronunciation for 'breakfast'." },
    { phrase: "راح (raah) / وراح", msa: "ذهب (dhahaba)", desc: "Commonly used in Egyptian and Gulf to mean 'went'." },
    { phrase: "مبسوط (mabsoot)", msa: "سعيد (sa'eed)", desc: "Egyptian and Levantine word for 'happy' or 'satisfied'." },
    { phrase: "الراجل (el-raagel)", msa: "الرجل (al-rajul)", desc: "Egyptian pronunciation for 'the man' (hard G sound)." }
  ],
  levantine: [
    { phrase: "الشب (el-shab)", msa: "الولد (al-walad)", desc: "Levantine for 'the young man' or 'the boy'." },
    { phrase: "قعد (qa3ad)", msa: "جلس (jalasa)", desc: "Levantine pronunciation where 'qaf' becomes a glottal stop (a'ad)." },
    { phrase: "وحكوا (wi Hakoo)", msa: "وتحدثوا (wa tahaddathoo)", desc: "Levantine for 'and they talked/spoke'." },
    { phrase: "معهن (ma3hon)", msa: "معهم (ma'ahum)", desc: "Levantine pronoun suffix for 'with them'." },
    { phrase: "شو (shu)", msa: "ماذا (madha)", desc: "Shortened from 'ayyu shay' (what thing) meaning 'what'." },
    { phrase: "بدي (baddi)", msa: "أريد (ureed)", desc: "Levantine for 'I want' (literally 'in my desire')." },
    { phrase: "كتير (kteer)", msa: "جداً (jiddan)", desc: "Levantine for 'very' or 'a lot'." },
    { phrase: "منيح (mneeH)", msa: "جيد (jayyid)", desc: "Standard Levantine word for 'good' or 'fine'." },
    { phrase: "بلش (ballash) / وبلش", msa: "بدأ (bada'a)", desc: "Levantine word for 'started'." }
  ],
  gulf: [
    { phrase: "سويت (sawwait)", msa: "فعلت (fa'alt)", desc: "Gulf dialect for 'I did' or 'I made'." },
    { phrase: "زين (zain)", msa: "جيد (jayyid)", desc: "Commonly used in the Gulf to mean 'good' or 'okay'." },
    { phrase: "شفت (shift) / وشفت", msa: "رأيت (ra'ayt)", desc: "Gulf dialect for 'I saw'." },
    { phrase: "وايد (wayed)", msa: "جداً (jiddan) / كثيراً", desc: "Gulf dialect word for 'a lot' or 'very' (related to 'wajid')." },
    { phrase: "شلونك؟ (shlonik)", msa: "كيف حالك؟ (kayfa haluka)", desc: "Gulf greeting meaning 'How are you?' (literally 'what is your color?')." }
  ],
  maghrebi: [
    { phrase: "فاق (faq)", msa: "استيقظ (istayqaza)", desc: "Maghrebi Darija for 'woke up'." },
    { phrase: "بكري (bkri)", msa: "مبكراً (mubakkiran)", desc: "Darija for 'early'." },
    { phrase: "ناض (naad)", msa: "نهض (nahada)", desc: "Darija for 'got up' or 'stood up'." },
    { phrase: "الفراش (l-frash)", msa: "السرير (al-sareer)", desc: "Darija word for 'bed'." },
    { phrase: "حوايجو (Hwayjo)", msa: "ملابسه (malabisuhu)", desc: "Darija word for 'his clothes'." },
    { phrase: "واجد (wajed) / موجد (mowjed)", msa: "مستعد (musta'idd)", desc: "Darija word for 'ready'." },
    { phrase: "ومشى (w msha) / مشى", msa: "ذهب (dhahaba)", desc: "Darija word for 'went' (literally 'walked')." },
    { phrase: "الدار (l-dar)", msa: "البيت (al-bayt)", desc: "Darija word for 'the house' or 'home'." },
    { phrase: "بزاف (bzaaf)", msa: "جداً (jiddan) / كثيراً", desc: "Darija for 'a lot' or 'very'." },
    { phrase: "كيداير (kidayr)", msa: "كيف حالك؟ (kayfa haluka)", desc: "Darija for 'How are you?' (literally 'how are you doing?')." },
    { phrase: "بجوج (bjuj)", msa: "معاً (ma'an)", desc: "Darija word for 'together' or 'both of them'." },
    { phrase: "زوينة (zwina)", msa: "جميلة (jameelah)", desc: "Darija word for 'beautiful' or 'good'." }
  ]
};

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

    // Add direction hint
    const hint = document.createElement("p");
    hint.innerText = "← Tap words to see translation. Read from right to left.";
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

      // Extract ONLY Arabic (remove latin transliteration)
      const arabic = wordObj.word.split(" (")[0];
      span.innerText = arabic;

      span.onclick = (e) => showPopup(e, wordObj);
      container.appendChild(span);
    });

    // ===== DISPLAY DIALECT INSIGHTS =====
    renderInsights(dialect, story.content);

  });


// ===== POPUP =====
function showPopup(event, wordObj) {
  const popup = document.getElementById("popup");

  popup.innerHTML = `
    <strong>${wordObj.word}</strong>
    <span>${wordObj.meaning || ""}</span>
  `;

  popup.style.display = "block";

  // Screen metrics bounding
  const screenWidth = window.innerWidth;
  const popupWidth = 180; 

  let left = event.pageX - (popupWidth / 2);
  let top = event.pageY - 75;

  if (left + popupWidth > screenWidth) {
    left = screenWidth - popupWidth - 10;
  }
  if (left < 10) {
    left = 10;
  }
  if (top < 10) {
    top = 10;
  }

  popup.style.left = left + "px";
  popup.style.top = top + "px";
  
  // Highlight active word
  document.querySelectorAll(".word").forEach(w => w.classList.remove("active"));
  event.target.classList.add("active");
  event.stopPropagation();
}


// ===== RENDER DIALECT COMPARISONS =====
function renderInsights(dialect, storyContent) {
  const insightsArea = document.getElementById("dialectInsightsArea");
  const insightsList = document.getElementById("insightsList");
  
  if (!insightsArea || !insightsList) return;
  
  const dialectGlossary = DIALECT_EXPLANATIONS[dialect];
  if (!dialectGlossary || dialectGlossary.length === 0) {
    insightsArea.style.display = "none";
    return;
  }
  
  // Filter glossary to words actually used in this story
  const matchingInsights = dialectGlossary.filter(insight => {
    return storyContent.some(wordObj => {
      const wordArabic = wordObj.word.split(" (")[0];
      return wordArabic.includes(insight.phrase.split(" ")[0]);
    });
  });
  
  if (matchingInsights.length > 0) {
    insightsList.innerHTML = "";
    matchingInsights.forEach(insight => {
      const div = document.createElement("div");
      div.className = "insight-item";
      div.innerHTML = `
        <div class="insight-comparison">
          <span style="color:var(--gold-color);">${insight.phrase}</span> 
          <span style="opacity:0.5; font-size:12px; margin: 0 5px;">➔</span> 
          <span style="color:var(--accent-color);">${insight.msa} (MSA)</span>
        </div>
        <div class="insight-desc">${insight.desc}</div>
      `;
      insightsList.appendChild(div);
    });
    insightsArea.style.display = "block";
  } else {
    insightsArea.style.display = "none";
  }
}


// ===== COMPLETE STORY & XP REWARD =====
function finishStory() {
  const btn = document.getElementById("btnCompleteStory");
  if (btn.disabled) return;
  
  btn.disabled = true;
  btn.innerText = "✓ Story Completed! +25 XP Added!";
  btn.style.background = "var(--primary-color)";
  btn.style.color = "black";
  
  // Award XP
  if (typeof addXP === "function") {
    addXP(25);
  }
  
  // Award Badge: Read First Story
  if (typeof unlockBadge === "function") {
    unlockBadge("first_story");
  }
  
  // Go back to story list after short delay
  setTimeout(() => {
    window.location.href = "dialect.html";
  }, 2000);
}


// ===== CLOSE POPUP =====
document.addEventListener("click", function(e) {
  if (!e.target.classList.contains("word")) {
    document.getElementById("popup").style.display = "none";
    document.querySelectorAll(".word").forEach(w => w.classList.remove("active"));
  }
});