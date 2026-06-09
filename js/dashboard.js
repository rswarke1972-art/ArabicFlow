// js/dashboard.js

function updateDashboardUI() {
  Progress.updateStreak(); // Ensure streak is active
  const progress = Progress.get();

  const reviewsDue = document.getElementById("reviewsDue");
  const dailyGoal = document.getElementById("dailyGoal");
  const streak = document.getElementById("streak");
  const wordsLearned = document.getElementById("wordsLearned");
  const storiesCompleted = document.getElementById("storiesCompleted");

  if (streak) {
    streak.innerText = `${progress.streak.current} Days`;
  }

  if (dailyGoal) {
    dailyGoal.innerText = `${progress.dailyGoal.completedToday} / ${progress.dailyGoal.target} Completed`;
  }

  if (wordsLearned) {
    wordsLearned.innerText = progress.stats.wordsLearned;
  }

  if (storiesCompleted) {
    storiesCompleted.innerText = progress.stats.storiesCompleted;
  }

  // Temporary stub for reviews due until SRS is implemented
  if (reviewsDue) {
    if (window.SRS) {
        reviewsDue.innerText = `${window.SRS.getReviewsDue().length} Reviews Due`;
    } else {
        reviewsDue.innerText = `0 Reviews Due`;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateDashboardUI();
});
