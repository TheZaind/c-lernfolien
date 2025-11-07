/* ============================================
   C# OOP MICROLEARNING - GAMIFICATION ENGINE
   ============================================ */

// === STATE MANAGEMENT ===
let points = 0;
let streak = 0;
let achievements = [];
let completedChapters = [];
let totalQuizzes = 0;
let correctAnswers = 0;

// === ACHIEVEMENT DEFINITIONS ===
const ACHIEVEMENTS = {
  first_step: { name: '🎯 Erste Schritte', desc: 'Erstes Kapitel gestartet!', points: 10 },
  perfect_quiz: { name: '💯 Perfekt!', desc: 'Quiz ohne Fehler gelöst', points: 25 },
  streak_5: { name: '🔥 Streak Master', desc: '5er Streak erreicht', points: 30 },
  streak_10: { name: '⚡ Mega Streak', desc: '10er Streak erreicht', points: 50 },
  half_way: { name: '🏃 Halbzeit', desc: '3 Kapitel abgeschlossen', points: 40 },
  all_chapters: { name: '🏆 Completionist', desc: 'Alle Kapitel abgeschlossen', points: 100 },
  point_hunter_100: { name: '💰 Point Hunter', desc: '100 Punkte erreicht', points: 20 },
  point_hunter_500: { name: '💎 Point Master', desc: '500 Punkte erreicht', points: 50 },
  night_owl: { name: '🦉 Nachteule', desc: 'Nachts (22-6 Uhr) gelernt', points: 15 },
  early_bird: { name: '🐦 Frühaufsteher', desc: 'Früh morgens (5-8 Uhr) gelernt', points: 15 },
  speed_demon: { name: '⚡ Geschwindigkeitsteufel', desc: 'Kapitel in unter 5 Min', points: 30 },
  knowledge_seeker: { name: '📚 Wissenssucher', desc: 'Alle Demos angeschaut', points: 25 },
  code_master: { name: '👨‍💻 Code Master', desc: '10 Code-Quizzes richtig', points: 40 },
  accuracy_expert: { name: '🎯 Präzisionsexperte', desc: '90% Genauigkeit erreicht', points: 60 },
  persistent: { name: '💪 Ausdauernd', desc: '3 Tage hintereinander gelernt', points: 50 }
};

// === INIT FUNCTION ===
function init() {
  loadState();
  updateUI();
  checkTimeBasedAchievements();
  trackChapterStart();
}

// === LOCAL STORAGE ===
function saveState() {
  const state = {
    points,
    streak,
    achievements,
    completedChapters,
    totalQuizzes,
    correctAnswers,
    lastVisit: new Date().toISOString(),
    visitDates: getVisitDates()
  };
  localStorage.setItem('csharp_oop_state', JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem('csharp_oop_state');
  if (saved) {
    const state = JSON.parse(saved);
    points = state.points || 0;
    streak = state.streak || 0;
    achievements = state.achievements || [];
    completedChapters = state.completedChapters || [];
    totalQuizzes = state.totalQuizzes || 0;
    correctAnswers = state.correctAnswers || 0;
    
    // Check if streak should reset (more than 24 hours)
    if (state.lastVisit) {
      const lastVisit = new Date(state.lastVisit);
      const now = new Date();
      const hoursDiff = (now - lastVisit) / (1000 * 60 * 60);
      if (hoursDiff > 24) {
        streak = 0;
      }
    }
  }
  
  // Also load from URL params (for navigation between chapters)
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('points')) {
    points = parseInt(urlParams.get('points')) || points;
  }
  if (urlParams.has('streak')) {
    streak = parseInt(urlParams.get('streak')) || streak;
  }
  if (urlParams.has('achievements')) {
    try {
      const urlAchievements = JSON.parse(urlParams.get('achievements'));
      achievements = [...new Set([...achievements, ...urlAchievements])];
    } catch (e) {}
  }
}

function getVisitDates() {
  const saved = localStorage.getItem('csharp_oop_state');
  if (saved) {
    const state = JSON.parse(saved);
    const dates = state.visitDates || [];
    const today = new Date().toDateString();
    if (!dates.includes(today)) {
      dates.push(today);
    }
    return dates.slice(-7); // Keep last 7 days
  }
  return [new Date().toDateString()];
}

function clearState() {
  localStorage.removeItem('csharp_oop_state');
  points = 0;
  streak = 0;
  achievements = [];
  completedChapters = [];
  totalQuizzes = 0;
  correctAnswers = 0;
  saveState();
}

// === GAMIFICATION FUNCTIONS ===
function addPoints(amount, reason = '') {
  points += amount;
  saveState();
  updateUI();
  
  // Check for point-based achievements
  if (points >= 100 && !hasAchievement('point_hunter_100')) {
    unlockAchievement('point_hunter_100');
  }
  if (points >= 500 && !hasAchievement('point_hunter_500')) {
    unlockAchievement('point_hunter_500');
  }
  
  // Visual feedback
  showPointsFeedback(amount, reason);
}

function increaseStreak() {
  streak++;
  saveState();
  updateUI();
  
  // Check for streak achievements
  if (streak === 5 && !hasAchievement('streak_5')) {
    unlockAchievement('streak_5');
  }
  if (streak === 10 && !hasAchievement('streak_10')) {
    unlockAchievement('streak_10');
  }
}

function resetStreak() {
  streak = 0;
  saveState();
  updateUI();
}

function unlockAchievement(achievementId) {
  if (!hasAchievement(achievementId) && ACHIEVEMENTS[achievementId]) {
    achievements.push(achievementId);
    const achievement = ACHIEVEMENTS[achievementId];
    addPoints(achievement.points, achievement.name);
    saveState();
    showAchievementPopup(achievement);
    updateUI();
  }
}

function hasAchievement(achievementId) {
  return achievements.includes(achievementId);
}

function completeChapter(chapterNumber) {
  if (!completedChapters.includes(chapterNumber)) {
    completedChapters.push(chapterNumber);
    addPoints(50, `Kapitel ${chapterNumber} abgeschlossen! 🎉`);
    saveState();
    
    // Check chapter-based achievements
    if (completedChapters.length === 1 && !hasAchievement('first_step')) {
      unlockAchievement('first_step');
    }
    if (completedChapters.length === 3 && !hasAchievement('half_way')) {
      unlockAchievement('half_way');
    }
    if (completedChapters.length === 6 && !hasAchievement('all_chapters')) {
      unlockAchievement('all_chapters');
    }
  }
}

function trackChapterStart() {
  if (completedChapters.length === 0 && !hasAchievement('first_step')) {
    setTimeout(() => {
      unlockAchievement('first_step');
    }, 2000);
  }
}

// === QUIZ FUNCTIONS ===
function checkQuizAnswer(isCorrect, pointsValue = 10) {
  totalQuizzes++;
  
  if (isCorrect) {
    correctAnswers++;
    increaseStreak();
    const streakBonus = Math.min(streak * 2, 20);
    addPoints(pointsValue + streakBonus, `+${streakBonus} Streak-Bonus!`);
    
    // Check accuracy
    const accuracy = (correctAnswers / totalQuizzes) * 100;
    if (accuracy >= 90 && totalQuizzes >= 10 && !hasAchievement('accuracy_expert')) {
      unlockAchievement('accuracy_expert');
    }
    
    return true;
  } else {
    resetStreak();
    return false;
  }
}

function checkPerfectQuiz(allCorrect) {
  if (allCorrect && !hasAchievement('perfect_quiz')) {
    unlockAchievement('perfect_quiz');
  }
}

// === TIME-BASED ACHIEVEMENTS ===
function checkTimeBasedAchievements() {
  const hour = new Date().getHours();
  
  // Night Owl (22:00 - 6:00)
  if ((hour >= 22 || hour < 6) && !hasAchievement('night_owl')) {
    unlockAchievement('night_owl');
  }
  
  // Early Bird (5:00 - 8:00)
  if (hour >= 5 && hour < 8 && !hasAchievement('early_bird')) {
    unlockAchievement('early_bird');
  }
  
  // Check consecutive days
  checkConsecutiveDays();
}

function checkConsecutiveDays() {
  const dates = getVisitDates();
  if (dates.length >= 3) {
    let consecutive = 1;
    for (let i = dates.length - 1; i > 0; i--) {
      const current = new Date(dates[i]);
      const previous = new Date(dates[i - 1]);
      const diffDays = (current - previous) / (1000 * 60 * 60 * 24);
      if (diffDays <= 1.5) { // Allow some flexibility
        consecutive++;
      } else {
        break;
      }
    }
    if (consecutive >= 3 && !hasAchievement('persistent')) {
      unlockAchievement('persistent');
    }
  }
}

// === NAVIGATION ===
function goToChapter(file) {
  saveState();
  window.location.href = file;
}

function goToIndex() {
  saveState();
  window.location.href = 'index.html';
}

function goToFinale() {
  saveState();
  window.location.href = 'finale.html';
}

// === UI UPDATES ===
function updateUI() {
  // Update stats display
  const statsEl = document.getElementById('stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-item points">
        <span class="stat-icon">⭐</span>
        <span>${points} Punkte</span>
      </div>
      <div class="stat-item streak">
        <span class="stat-icon">🔥</span>
        <span>${streak}x Streak</span>
      </div>
      <div class="stat-item achievements">
        <span class="stat-icon">🏆</span>
        <span>${achievements.length}/${Object.keys(ACHIEVEMENTS).length}</span>
      </div>
    `;
  }
  
  // Update accuracy if element exists
  const accuracyEl = document.getElementById('accuracy');
  if (accuracyEl && totalQuizzes > 0) {
    const accuracy = Math.round((correctAnswers / totalQuizzes) * 100);
    accuracyEl.textContent = `${accuracy}%`;
  }
}

function showPointsFeedback(amount, reason) {
  const feedback = document.createElement('div');
  feedback.className = 'points-feedback';
  feedback.style.cssText = `
    position: fixed;
    top: 120px;
    right: 2rem;
    background: #ffff00;
    color: #0a0a0a;
    padding: 1rem 1.5rem;
    font-weight: bold;
    font-size: 1.5rem;
    border: 4px solid #0a0a0a;
    z-index: 1000;
    animation: slideInRight 0.5s ease-out, fadeOut 0.5s ease-out 2.5s;
  `;
  feedback.textContent = `+${amount} 🌟${reason ? ' ' + reason : ''}`;
  document.body.appendChild(feedback);
  
  setTimeout(() => feedback.remove(), 3000);
}

function showAchievementPopup(achievement) {
  const popup = document.createElement('div');
  popup.className = 'achievement-popup';
  popup.innerHTML = `
    <h4>🎉 Achievement Freigeschaltet!</h4>
    <p><strong>${achievement.name}</strong></p>
    <p>${achievement.desc}</p>
    <p style="color: #ffff00; margin-top: 0.5rem;">+${achievement.points} Punkte!</p>
  `;
  document.body.appendChild(popup);
  
  // Play a sound (if you want to add audio later)
  // new Audio('achievement.mp3').play();
  
  setTimeout(() => popup.remove(), 5000);
}

// === SLIDE NAVIGATION ===
let currentSlide = 0;

function initSlideNavigation(totalSlides) {
  showSlide(currentSlide);
  updateProgress();
}

function showSlide(index) {
  const slides = document.querySelectorAll('.slide');
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });
  
  // Update navigation buttons
  const prevBtn = document.querySelector('.nav-btn.prev');
  const nextBtn = document.querySelector('.nav-btn.next');
  
  if (prevBtn) prevBtn.disabled = index === 0;
  if (nextBtn) {
    const isLastSlide = index === slides.length - 1;
    nextBtn.textContent = isLastSlide ? 'Kapitel abschließen →' : 'Weiter →';
  }
  
  updateProgress();
}

function nextSlide() {
  const slides = document.querySelectorAll('.slide');
  if (currentSlide < slides.length - 1) {
    currentSlide++;
    showSlide(currentSlide);
    addPoints(5, 'Slide abgeschlossen');
  } else {
    // Chapter completed
    const chapterNumber = getCurrentChapterNumber();
    if (chapterNumber) {
      completeChapter(chapterNumber);
    }
    // Navigate to next chapter or finale
    goToNextChapter();
  }
}

function prevSlide() {
  if (currentSlide > 0) {
    currentSlide--;
    showSlide(currentSlide);
  }
}

function updateProgress() {
  const slides = document.querySelectorAll('.slide');
  const progressBar = document.getElementById('progress');
  const progressText = document.getElementById('progress-text');
  
  if (progressBar) {
    const percentage = ((currentSlide + 1) / slides.length) * 100;
    progressBar.style.width = percentage + '%';
  }
  
  if (progressText) {
    progressText.textContent = `${currentSlide + 1} / ${slides.length}`;
  }
}

function getCurrentChapterNumber() {
  const path = window.location.pathname;
  const match = path.match(/kapitel(\d+)/);
  return match ? parseInt(match[1]) : null;
}

function goToNextChapter() {
  const currentChapter = getCurrentChapterNumber();
  if (currentChapter && currentChapter < 6) {
    goToChapter(`kapitel${currentChapter + 1}.html`);
  } else {
    goToFinale();
  }
}

// === QUIZ HELPERS ===
function handleMultipleChoice(element, isCorrect) {
  const allOptions = element.parentElement.querySelectorAll('.quiz-option');
  allOptions.forEach(opt => opt.classList.add('disabled'));
  
  if (isCorrect) {
    element.classList.add('correct');
    showQuizFeedback(true, 'Richtig! 🎉');
    checkQuizAnswer(true, 10);
  } else {
    element.classList.add('wrong');
    showQuizFeedback(false, 'Leider falsch. Versuche es nochmal!');
    checkQuizAnswer(false);
    
    // Show correct answer
    setTimeout(() => {
      allOptions.forEach(opt => {
        if (opt.dataset.correct === 'true') {
          opt.classList.add('correct');
        }
      });
    }, 500);
  }
}

function handleTrueFalse(isCorrect) {
  if (isCorrect) {
    showQuizFeedback(true, 'Korrekt! ✓');
    checkQuizAnswer(true, 10);
  } else {
    showQuizFeedback(false, 'Falsch! ✗');
    checkQuizAnswer(false);
  }
}

function showQuizFeedback(isCorrect, message) {
  const feedbackEl = document.getElementById('quiz-feedback') || 
                     document.querySelector('.quiz-feedback');
  
  if (feedbackEl) {
    feedbackEl.className = `quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
    feedbackEl.textContent = message;
    feedbackEl.style.display = 'block';
  }
}

// === DRAG & DROP HELPERS ===
function initDragDrop() {
  const dragItems = document.querySelectorAll('.drag-item');
  const dropZones = document.querySelectorAll('.drop-zone');
  
  dragItems.forEach(item => {
    item.draggable = true;
    item.addEventListener('dragstart', handleDragStart);
    item.addEventListener('dragend', handleDragEnd);
  });
  
  dropZones.forEach(zone => {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('drop', handleDrop);
    zone.addEventListener('dragleave', handleDragLeave);
  });
}

function handleDragStart(e) {
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/html', e.target.innerHTML);
  e.dataTransfer.setData('text/plain', e.target.dataset.value);
  e.target.style.opacity = '0.5';
}

function handleDragEnd(e) {
  e.target.style.opacity = '1';
}

function handleDragOver(e) {
  if (e.preventDefault) e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.target.classList.add('drag-over');
  return false;
}

function handleDragLeave(e) {
  e.target.classList.remove('drag-over');
}

function handleDrop(e) {
  if (e.stopPropagation) e.stopPropagation();
  e.preventDefault();
  
  const dropZone = e.target.closest('.drop-zone');
  dropZone.classList.remove('drag-over');
  
  const draggedValue = e.dataTransfer.getData('text/plain');
  const correctValue = dropZone.dataset.correct;
  
  if (draggedValue === correctValue) {
    dropZone.classList.add('filled', 'correct');
    dropZone.innerHTML = e.dataTransfer.getData('text/html');
    checkQuizAnswer(true, 15);
  } else {
    dropZone.classList.add('wrong');
    setTimeout(() => dropZone.classList.remove('wrong'), 1000);
    checkQuizAnswer(false);
  }
  
  return false;
}

// === ANIMATIONS ===
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes fadeOut {
    to { opacity: 0; transform: translateY(-20px); }
  }
`;
document.head.appendChild(style);

// === EXPORT FOR TESTING ===
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    addPoints,
    increaseStreak,
    resetStreak,
    unlockAchievement,
    checkQuizAnswer,
    completeChapter
  };
}
