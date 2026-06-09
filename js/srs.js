// js/srs.js

const SRS_KEY = "af_srs";

function getSRSData() {
  const data = localStorage.getItem(SRS_KEY);
  return data ? JSON.parse(data) : {};
}

function saveSRSData(data) {
  localStorage.setItem(SRS_KEY, JSON.stringify(data));
}

function getReviewsDue() {
  const data = getSRSData();
  const now = Date.now();
  const due = [];

  for (const [id, item] of Object.entries(data)) {
    if (item.nextReview <= now) {
      due.push({ id, ...item });
    }
  }

  // Sort by nextReview (oldest first)
  return due.sort((a, b) => a.nextReview - b.nextReview);
}

function addWordToSRS(id, word, meaning, dialect = 'msa') {
  const data = getSRSData();
  if (data[id]) return false; // Already tracking

  data[id] = {
    word,
    meaning,
    dialect,
    stage: 0,
    lastReview: 0,
    nextReview: Date.now(), // Due immediately
    interval: 0, // Days
    easeFactor: 2.5,
    successes: 0,
    failures: 0,
    mastery: 0
  };

  saveSRSData(data);
  return true;
}

// grade: 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
function updateSRSWord(id, grade) {
  const data = getSRSData();
  const item = data[id];
  if (!item) return;

  const previousMastery = item.mastery;

  if (grade >= 3) {
    if (item.successes === 0) {
      item.interval = 1;
    } else if (item.successes === 1) {
      item.interval = 6;
    } else {
      item.interval = Math.round(item.interval * item.easeFactor);
    }

    if (grade === 4) {
      item.easeFactor += 0.15;
      item.interval = Math.round(item.interval * 1.3); // Easy bonus
    }

    item.successes += 1;
    item.mastery = Math.min(100, Math.floor((item.interval / 21) * 100)); // 21+ days interval = 100%
  } else {
    item.successes = 0;
    item.failures += 1;
    item.interval = 1;

    if (grade === 1) {
        item.easeFactor = Math.max(1.3, item.easeFactor - 0.2);
    } else if (grade === 2) {
        item.easeFactor = Math.max(1.3, item.easeFactor - 0.15);
    }

    item.mastery = Math.max(0, previousMastery - 20);
  }

  item.stage = item.interval > 21 ? 3 : (item.interval > 0 ? 2 : 1);
  item.lastReview = Date.now();
  item.nextReview = Date.now() + (item.interval * 24 * 60 * 60 * 1000);

  data[id] = item;
  saveSRSData(data);

  // Update global stats
  if (window.Progress) {
      if (item.mastery === 100 && previousMastery < 100) {
          Progress.incrementStat("wordsMastered");
      }
      Progress.updateDailyGoal(1);
  }

  return item;
}

window.SRS = {
  get: getSRSData,
  save: saveSRSData,
  getReviewsDue,
  addWord: addWordToSRS,
  update: updateSRSWord
};
