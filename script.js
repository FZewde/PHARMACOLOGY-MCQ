// ==========================================
// 1. QUESTION BANK DATA STRUCTURE
// ==========================================
const cnsQuestionBank = [
  // --- OPIOIDS ---
  {
    category: "opioids",
    categoryLabel: "Opioid Analgesics",
    question: "Which opioid agonist acts primarily on mu-receptors and is also used off-label to treat severe shivering post-anesthesia?",
    options: ["Morphine", "Meperidine", "Fentanyl", "Methadone"],
    correct: 1,
    explanation: "Meperidine has anti-shivering properties mediated through its action at alpha-2 adrenoreceptors in addition to mu-opioid agonist activity."
  },
  {
    category: "opioids",
    categoryLabel: "Opioid Antagonists",
    question: "Which drug is a pure opioid receptor antagonist that can be administered orally for long-term maintenance in opioid detox programs?",
    options: ["Naloxone", "Naltrexone", "Buprenorphine", "Nalbuphine"],
    correct: 1,
    explanation: "Naltrexone has high oral bioavailability and a long duration of action (up to 24-48 hours), making it ideal for maintaining detoxification."
  },

  // --- SEDATIVES & HYPNOTICS ---
  {
    category: "sedatives",
    categoryLabel: "Sedatives & Hypnotics",
    question: "Which non-benzodiazepine hypnotic ('Z-drug') binds selectively to the BZ1 subtype of GABA-A receptors to treat insomnia?",
    options: ["Buspirone", "Zolpidem", "Diazepam", "Phenobarbital"],
    correct: 1,
    explanation: "Zolpidem binds selectively to the alpha-1 subunit (BZ1) of GABA-A receptors, producing hypnotic effects with minimal muscle relaxation or anticonvulsant activity."
  },

  // --- ANTIDEPRESSANTS ---
  {
    category: "antidepressants",
    categoryLabel: "Antidepressants",
    question: "A patient taking Phenelzine (an MAOI) consumes aged cheese and wine. Which hypertensive crisis mediator builds up in systemic circulation?",
    options: ["Serotonin", "Tyramine", "Histamine", "Dopamine"],
    correct: 1,
    explanation: "Inhibition of intestinal and hepatic MAO-A prevents the breakdown of dietary tyramine, causing catecholamine release and a hypertensive crisis."
  },

  // --- ANESTHETICS ---
  {
    category: "anesthetics",
    categoryLabel: "General Anesthetics",
    question: "Which intravenous anesthetic agent produces 'dissociative anesthesia' and maintains cardiovascular stability by stimulating sympathetic activity?",
    options: ["Propofol", "Etomidate", "Ketamine", "Midazolam"],
    correct: 2,
    explanation: "Ketamine is an NMDA receptor antagonist that causes dissociative anesthesia and increases blood pressure/heart rate via sympathetic stimulation."
  }
];

// ==========================================
// 2. STATE VARIABLES
// ==========================================
let activeQuizBank = [];
let currentQuestionIndex = 0;
let score = 0;
let timerInterval = null;
const TIME_LIMIT = 15;
let timeLeft = TIME_LIMIT;

// ==========================================
// 3. DOM ELEMENTS
// ==========================================
const setupScreen = document.getElementById('setup-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const categorySelect = document.getElementById('category-select');
const questionCountSelect = document.getElementById('question-count');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

const categoryBadge = document.getElementById('category-badge');
const questionText = document.getElementById('question-text');
const optionsGrid = document.getElementById('options-grid');
const progressEl = document.getElementById('progress');
const timerBadge = document.getElementById('timer-badge');
const scoreBadge = document.getElementById('score-badge');

const explanationBox = document.getElementById('explanation-box');
const explanationText = document.getElementById('explanation-text');
const nextBtn = document.getElementById('next-btn');
const finalPercentage = document.getElementById('final-percentage');
const finalScoreText = document.getElementById('final-score-text');

// ==========================================
// 4. SHUFFLE ALGORITHM
// ==========================================
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ==========================================
// 5. QUIZ CONTROL ENGINE
// ==========================================
startBtn.addEventListener('click', initializeQuiz);

function initializeQuiz() {
  const selectedCategory = categorySelect.value;
  const requestedCount = parseInt(questionCountSelect.value, 10);

  let filteredBank = selectedCategory === 'all' 
    ? cnsQuestionBank 
    : cnsQuestionBank.filter(q => q.category === selectedCategory);

  if (filteredBank.length === 0) {
    alert("No questions found for this specific category.");
    return;
  }

  // Shuffle array and slice to selected total
  activeQuizBank = shuffleArray(filteredBank).slice(0, requestedCount);

  currentQuestionIndex = 0;
  score = 0;
  scoreBadge.textContent = `Score: 0`;

  setupScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');

  loadQuestion();
}

function loadQuestion() {
  explanationBox.classList.add('hidden');
  optionsGrid.innerHTML = '';
  
  const q = activeQuizBank[currentQuestionIndex];

  progressEl.textContent = `Question ${currentQuestionIndex + 1} of ${activeQuizBank.length}`;
  categoryBadge.textContent = q.categoryLabel;
  questionText.textContent = q.question;

  q.options.forEach((optionText, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = optionText;
    btn.addEventListener('click', () => selectOption(index, q.correct, q.explanation));
    optionsGrid.appendChild(btn);
  });

  startTimer();
}

function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIME_LIMIT;
  timerBadge.classList.remove('time-warning');
  timerBadge.textContent = `Time: ${timeLeft}s`;

  timerInterval = setInterval(() => {
    timeLeft--;
    timerBadge.textContent = `Time: ${timeLeft}s`;

    if (timeLeft <= 3) {
      timerBadge.classList.add('time-warning');
    }

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  const q = activeQuizBank[currentQuestionIndex];
  const allBtns = optionsGrid.querySelectorAll('.option-btn');

  allBtns.forEach(btn => btn.disabled = true);
  allBtns[q.correct].classList.add('correct');

  explanationText.textContent = `⏰ Time expired! ${q.explanation}`;
  explanationBox.classList.remove('hidden');
}

function selectOption(selectedIndex, correctIndex, explanation) {
  clearInterval(timerInterval);

  const allBtns = optionsGrid.querySelectorAll('.option-btn');
  allBtns.forEach(btn => btn.disabled = true);

  if (selectedIndex === correctIndex) {
    allBtns[selectedIndex].classList.add('correct');
    score++;
    scoreBadge.textContent = `Score: ${score}`;
  } else {
    allBtns[selectedIndex].classList.add('wrong');
    allBtns[correctIndex].classList.add('correct');
  }

  explanationText.textContent = explanation;
  explanationBox.classList.remove('hidden');
}

nextBtn.addEventListener('click', () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < activeQuizBank.length) {
    loadQuestion();
  } else {
    showResults();
  }
});

function showResults() {
  clearInterval(timerInterval);
  quizScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  const percentage = Math.round((score / activeQuizBank.length) * 100);
  finalPercentage.textContent = `${percentage}%`;
  finalScoreText.textContent = `You correctly answered ${score} out of ${activeQuizBank.length} questions.`;
}

restartBtn.addEventListener('click', () => {
  resultScreen.classList.add('hidden');
  setupScreen.classList.remove('hidden');
});