// Improved JS: Added timer extension, localStorage for high score, error handling, progress updates, and better UX(e.g., disable options after selection).
// All code is modular, commented, and uses const/let appropriately.
const quizData = [
    {
        question: "What does 'let' declare in JavaScript?",
        options: ["A constant value", "A changeable variable", "A function", "An array"],
        correct: 1
    },
    {
        question: "Which is the strict equality operator?",
        options: ["==", "=", "===", "!="],
        correct: 2
    },
    {
        question: "What is the purpose of a for loop?",
        options: ["To declare variables", "To repeat code a set number of times", "To handle events", "To style elements"],
        correct: 1
    },
    {
        question: "How do you select an element by ID in the DOM?",
        options: ["querySelector", "getElementById", "createElement", "appendChild"],
        correct: 1
    },
    {
        question: "what is 'for' used for?",
        options: ["limited loops", "conditional loops", "string manipulation", "error checking"],
        correct: 0
    },
    {
        question: "what is while used for?",
        options: ["limited loops", "conditional loops", "string manipulation", "error checking"],
        correct: 1
    }
    // Students: Add more here for extension!
];


function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

const shuffledQuiz = shuffle(quizData);
let currentQuestion = 0;
let score = 0;
let totalQuestions = shuffledQuiz.length;
let selectedAnswer = -1;
let timerInterval;
let timeLeft = 20;
let highScore = localStorage.getItem('jsQuizHighScore') || 0;

// Utility: Update progress bar
function updateProgress() {
    const progress = ((currentQuestion + 1) / totalQuestions) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('current-q').textContent = currentQuestion + 1;
    document.getElementById('total-q').textContent = totalQuestions;
}
// Extension: Start timer for each question
function startTimer() {
    timeLeft = 20;
    document.getElementById('timer-container').style.display = 'block';
    document.getElementById('timer-text').textContent = timeLeft;
    document.getElementById('timer-fill').style.width = '100%';

    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer-text').textContent = timeLeft;
        document.getElementById('timer-fill').style.width = (timeLeft / 20 * 100) + '%';

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            nextQuestion(); // Auto-advance on timeout
        }
    }, 1000);
}
// Extension: Clear timer
function clearTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        document.getElementById('timer-container').style.display = 'none';
    }
}
function loadQuestion() {
    try {
        const q = shuffledQuiz[currentQuestion];
        if (!q) throw new Error('No question data');

        document.getElementById('question').textContent = q.question;
        const optionsDiv = document.getElementById('options');
        optionsDiv.innerHTML = '';

        q.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.textContent = option;
            btn.classList.add('option');
            btn.setAttribute('aria-label', `Option: ${option}`);
            btn.onclick = () => selectOption(index);
            optionsDiv.appendChild(btn);
        });

        document.getElementById('next-btn').style.display = 'none';
        updateProgress();
        startTimer(); // Extension: Timer starts
    } catch (error) {
        console.error('Error loading question:', error);
        document.getElementById('question').innerHTML = '<p style="color: red;">Error loading question.Check console.</p > ';
    }
}
function selectOption(index) {
    if (selectedAnswer !== -1) return; // Prevent multiple selections

    selectedAnswer = index;
    clearTimer(); // Stop timer on answer

    const options = document.querySelectorAll('.option');
    options.forEach((opt, i) => {
        opt.disabled = true; // Disable after selection
        opt.classList.remove('correct', 'incorrect');

        if (i === quizData[currentQuestion].correct) {
            opt.classList.add('correct');
        } else if (i === index && index !== quizData[currentQuestion].correct) {
            opt.classList.add('incorrect');
        }
    });

    document.getElementById('next-btn').style.display = 'block';
}
function nextQuestion() {
    if (selectedAnswer === shuffledQuiz[currentQuestion].correct) {
        score++;
    }

    currentQuestion++;
    selectedAnswer = -1;

    if (currentQuestion < totalQuestions) {
        loadQuestion();
    } else {
        showScore();
    }
}
function showScore() {
    clearTimer();
    document.getElementById('question-container').style.display = 'none';
    document.getElementById('score-container').style.display = 'block';

    const percentage = Math.round((score / totalQuestions) * 100);
    document.getElementById('score-circle-text').textContent = score;
    document.getElementById('total-score').textContent = totalQuestions;
    document.getElementById('score').textContent = score;
    document.getElementById('total').textContent = totalQuestions;

    let feedback = '';
    if (percentage >= 80) feedback = "Outstanding! You're a JavaScript wizard. 🌟";
    else if (percentage >= 60) feedback = "Well done! Keep practicing those concepts. 👍";
    else feedback = "Good start—dive back into the lecture notes for a refresh. 📚";
    document.getElementById('feedback').textContent = feedback;

    // Extension: High score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('jsQuizHighScore', highScore);
        document.getElementById('high-score').style.display = 'block';
        document.getElementById('high-score-val').textContent = highScore;
    }
}
function restartQuiz() {
    currentQuestion = 0;
    score = 0;
    selectedAnswer = -1;
    document.getElementById('question-container').style.display = 'block';
    document.getElementById('score-container').style.display = 'none';
    document.getElementById('high-score').style.display = 'none';
    loadQuestion();
}
// Initialize on page load
document.addEventListener('DOMContentLoaded', loadQuestion);