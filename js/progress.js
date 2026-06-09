// js/progress.js

const PROGRESS_KEY = "af_progress";

const defaultProgress = {
  streak: { current: 0, lastActiveDate: null },
  dailyGoal: { target: 20, completedToday: 0, date: null },
  stats: {
    wordsLearned: 0,
    wordsMastered: 0,
    storiesCompleted: 0,
    totalStudyTimeMins: 0
  },
  dialectProgress: {
    msa: 0,
    egyptian: 0,
    levantine: 0,
    gulf: 0,
    maghrebi: 0
  }
};

function getProgress() {
  const data = localStorage.getItem(PROGRESS_KEY);
  return data ? JSON.parse(data) : JSON.parse(JSON.stringify(defaultProgress));
}

function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

function updateStreak() {
  let progress = getProgress();
  const today = new Date().toISOString().split('T')[0];

  if (progress.streak.lastActiveDate === today) {
    return progress; // Already active today
  }

  if (progress.streak.lastActiveDate) {
    const lastActive = new Date(progress.streak.lastActiveDate);
    const currentDate = new Date(today);
    const diffTime = Math.abs(currentDate - lastActive);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      progress.streak.current += 1;
    } else {
      progress.streak.current = 1; // Streak broken
    }
  } else {
    progress.streak.current = 1; // First day
  }

  progress.streak.lastActiveDate = today;
  saveProgress(progress);
  return progress;
}

function updateDailyGoal(completedReviews) {
  let progress = getProgress();
  const today = new Date().toISOString().split('T')[0];

  if (progress.dailyGoal.date !== today) {
    progress.dailyGoal.completedToday = 0;
    progress.dailyGoal.date = today;
  }

  progress.dailyGoal.completedToday += completedReviews;
  saveProgress(progress);
  return progress;
}

function incrementStat(statName, amount = 1) {
  let progress = getProgress();
  if (progress.stats[statName] !== undefined) {
    progress.stats[statName] += amount;
    saveProgress(progress);
  }
}

window.Progress = {
  get: getProgress,
  updateStreak,
  updateDailyGoal,
  incrementStat
};
