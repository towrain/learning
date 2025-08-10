// Global variables
let score = 0;
let currentProblem = {};
let mathScore = 0;
let currentQuestion = 1;
let totalQuestions = 100;
let gameTimer = null;
let timeRemaining = 30 * 60; // 30 minutes in seconds
let gameStarted = false;
let questionsAnswered = 0;
let correctAnswers = 0;
let startTime = null;
let writingSectionInitialized = false; // Add flag to prevent multiple initializations

// ChatGPT variables
let openaiApiKey = null;
let isChatGPTEnabled = false;

let storyPrompts = [
    // 议论文（Persuasive Writing）
    "Should Children Be Allowed to Use Mobile Phones at School?",
    "Every Kid Should Learn to Cook",
    "Zoos Are Good for Animals – Do You Agree?",
    "Why We Should Have More Time for Recess",
    "Should Homework Be Optional?",

    // 说明文（Expository / Informative Writing）
    "How to Stay Healthy During Winter",
    "The Life Cycle of a Butterfly",
    "Why Reading Is Important",
    "What Makes a Good Friend?",
    "A Day in the Life of a Firefighter",

    // 叙事文（Narrative Writing）
    "The Day I Turned Invisible",
    "Lost in the School After Dark",
    "The Best Surprise Ever",
    "A Day I Will Never Forget",
    "If I Had a Secret Superpower",

    // 想象文（Creative / Imaginative Writing）
    "If I Could Travel Back in Time",
    "My Pet Dragon",
    "A World Where Everyone Could Fly",
    "The Door Behind My Bookshelf",
    "A Robot Became My Best Friend"
];
let practiceWords = [
    // Basic vocabulary
    "Happy", "Friend", "Magic", "Dream", "Smile", "Love", "Fun", "Play",
    "Story", "Adventure", "Wonder", "Brave", "Kind", "Smart", "Creative",
    
    // Argumentative writing vocabulary (Australian Year 4)
    "Opinion", "Reason", "Evidence", "Argument", "Persuade", "Explain",
    "Compare", "Contrast", "Believe", "Think", "Important", "Better",
    "Support", "Against", "Agree", "Disagree", "Because", "Therefore",
    
    // Vocabulary based on specific story topics
    "Mobile", "Phone", "School", "Cook", "Kitchen", "Zoo", "Animal", "Recess",
    "Homework", "Winter", "Healthy", "Butterfly", "Life", "Cycle", "Reading",
    "Firefighter", "Invisible", "Superpower", "Dragon", "Robot", "Time", "Travel",
    "Secret", "Door", "Bookshelf", "Fly", "World", "Surprise", "Memory",
    
    // Additional topic-aligned vocabulary
    "Technology", "Education", "Learning", "Safety", "Responsibility", "Freedom",
    "Choice", "Decision", "Convenience", "Distraction", "Focus", "Concentration",
    "Skill", "Knowledge", "Experience", "Practice", "Improvement", "Growth",
    "Development", "Understanding", "Awareness", "Consciousness", "Conservation",
    "Protection", "Environment", "Nature", "Wildlife", "Preservation", "Care",
    "Compassion", "Empathy", "Respect", "Appreciation", "Gratitude", "Wonder",
    "Curiosity", "Exploration", "Discovery", "Imagination", "Creativity", "Innovation",
    "Future", "Past", "Present", "Moment", "Opportunity", "Possibility", "Potential",
    "Achievement", "Success", "Challenge", "Obstacle", "Solution", "Problem-solving"
];
let currentPromptIndex = 0;
let currentWordIndex = 0;

// DOM elements
const scoreElement = document.getElementById('score');
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');
const timerElement = document.getElementById('timer');
const currentQuestionElement = document.getElementById('current-question');
const mathScoreElement = document.getElementById('math-score');
const startGameBtn = document.getElementById('start-game');
const newProblemBtn = document.getElementById('new-problem');
const gameResults = document.querySelector('.game-results');
const finalScoreElement = document.getElementById('final-score');
const questionsAnsweredElement = document.getElementById('questions-answered');
const timeTakenElement = document.getElementById('time-taken');
const accuracyElement = document.getElementById('accuracy');
const playAgainBtn = document.getElementById('play-again');
const goBackMathBtn = document.getElementById('go-back-math');
const goBackResultsBtn = document.getElementById('go-back-results');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializePWA();
    initializeNavigation();
    initializeMathGame();
    initializeWritingSection();
    initializeYearDropdown();
    initializeChatGPT();
    updateScore();
});

// PWA Initialization
function initializePWA() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('ServiceWorker registration successful');
            })
            .catch(err => {
                console.log('ServiceWorker registration failed: ', err);
            });
    }
    
    // PWA Install prompt
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button if not already installed
        showInstallButton();
    });
    
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('App is running in standalone mode');
    }
}

// Show PWA install button
function showInstallButton() {
    // Create install button if it doesn't exist
    if (!document.getElementById('pwa-install-btn')) {
        const installBtn = document.createElement('button');
        installBtn.id = 'pwa-install-btn';
        installBtn.className = 'pwa-install-btn';
        installBtn.innerHTML = '📱 Install App';
        installBtn.addEventListener('click', installPWA);
        
        // Add to header
        const header = document.querySelector('.app-header');
        header.appendChild(installBtn);
    }
}

// Install PWA
function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the install prompt');
            } else {
                console.log('User dismissed the install prompt');
            }
            deferredPrompt = null;
        });
    }
}

// Navigation functionality
function initializeNavigation() {
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSection = button.getAttribute('data-section');
            showSection(targetSection);
            
            // Update active button
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
}

function showSection(sectionId) {
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Math Game functionality
function initializeMathGame() {
    const answerBtns = document.querySelectorAll('.answer-btn');
    
    startGameBtn.addEventListener('click', startMathChallenge);
    newProblemBtn.addEventListener('click', nextQuestion);
    playAgainBtn.addEventListener('click', resetGame);
    goBackMathBtn.addEventListener('click', goBackToHome);
    goBackResultsBtn.addEventListener('click', goBackToHome);
    
    answerBtns.forEach(btn => {
        btn.addEventListener('click', () => checkAnswer(btn));
    });
    
    updateDisplay();
}

function startMathChallenge() {
    gameStarted = true;
    startTime = Date.now();
    startGameBtn.style.display = 'none';
    newProblemBtn.style.display = 'inline-block';
    
    // Start timer
    gameTimer = setInterval(updateTimer, 1000);
    
    // Generate first problem
    generateNewProblem();
    
    showMessage('🚀 Math Challenge Started! Good luck! 🚀', 'success');
}

function updateTimer() {
    if (timeRemaining > 0) {
        timeRemaining--;
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
        endGame();
    }
}

function generateNewProblem() {
    // Generate Year 4 level math problems (Australian curriculum) - Enhanced difficulty
    const problemTypes = [
        { type: 'addition', weight: 0.20 },
        { type: 'subtraction', weight: 0.20 },
        { type: 'decimal_addition', weight: 0.15 },
        { type: 'decimal_subtraction', weight: 0.15 },
        { type: 'multiplication', weight: 0.15 },
        { type: 'division', weight: 0.10 },
        { type: 'money', weight: 0.05 }
    ];
    
    const random = Math.random();
    let selectedType;
    let cumulativeWeight = 0;
    
    for (const probType of problemTypes) {
        cumulativeWeight += probType.weight;
        if (random <= cumulativeWeight) {
            selectedType = probType.type;
            break;
        }
    }
    
    let num1, num2, answer, operator, problemText;
    
    switch(selectedType) {
        case 'addition':
            // Addition with larger numbers (up to 4 digits)
            num1 = Math.floor(Math.random() * 9000) + 1000; // 1000-9999
            num2 = Math.floor(Math.random() * 9000) + 1000; // 1000-9999
            answer = num1 + num2;
            operator = '+';
            break;
        case 'subtraction':
            // Subtraction with larger numbers (up to 4 digits)
            num1 = Math.floor(Math.random() * 9000) + 1000; // 1000-9999
            num2 = Math.floor(Math.random() * (num1 - 100)) + 100; // Ensure positive result
            answer = num1 - num2;
            operator = '-';
            break;
        case 'decimal_addition':
            // Decimal addition with 1-2 decimal places
            num1 = Math.round((Math.random() * 99 + 1) * 100) / 100; // 1.00-99.99
            num2 = Math.round((Math.random() * 99 + 1) * 100) / 100; // 1.00-99.99
            answer = Math.round((num1 + num2) * 100) / 100; // Round to 2 decimal places
            operator = '+';
            break;
        case 'decimal_subtraction':
            // Decimal subtraction with 1-2 decimal places
            num1 = Math.round((Math.random() * 99 + 1) * 100) / 100; // 1.00-99.99
            num2 = Math.round((Math.random() * (num1 - 0.01)) * 100) / 100; // Ensure positive result
            answer = Math.round((num1 - num2) * 100) / 100; // Round to 2 decimal places
            operator = '-';
            break;
        case 'multiplication':
            // Harder multiplication with larger numbers (up to 25x25)
            num1 = Math.floor(Math.random() * 25) + 1; // 1-25
            num2 = Math.floor(Math.random() * 25) + 1; // 1-25
            answer = num1 * num2;
            operator = '×';
            break;
        case 'division':
            // Harder division with larger numbers and remainders
            num2 = Math.floor(Math.random() * 20) + 2; // 2-21 (avoid division by 1)
            answer = Math.floor(Math.random() * 20) + 1; // 1-20
            num1 = num2 * answer; // Ensure whole number division
            operator = '÷';
            break;
        case 'money':
            // Money calculations (dollars and cents)
            num1 = Math.floor(Math.random() * 100) + 1; // $1-$100
            num2 = Math.floor(Math.random() * 50) + 1; // $1-$50
            answer = num1 + num2;
            operator = '+';
            // Display as money format
            document.getElementById('num1').textContent = `$${num1}`;
            document.getElementById('operator').textContent = operator;
            document.getElementById('num2').textContent = `$${num2}`;
            document.getElementById('question-mark').textContent = '?';
            
            // Generate answer options with money distractors
            const answerOptions = [answer];
            while (answerOptions.length < 3) {
                let wrongAnswer;
                if (Math.random() < 0.4) {
                    // Common mistake: off by 1
                    wrongAnswer = answer + (Math.random() < 0.5 ? 1 : -1);
                } else if (Math.random() < 0.3) {
                    // Common mistake: off by 10
                    wrongAnswer = answer + (Math.random() < 0.5 ? 10 : -10);
                } else {
                    // Random wrong answer
                    wrongAnswer = Math.floor(Math.random() * 150) + 1;
                }
                
                if (wrongAnswer !== answer && wrongAnswer > 0 && !answerOptions.includes(wrongAnswer)) {
                    answerOptions.push(wrongAnswer);
                }
            }
            
            // Shuffle answer options
            answerOptions.sort(() => Math.random() - 0.5);
            
            const answerBtns = document.querySelectorAll('.answer-btn');
            answerBtns.forEach((btn, index) => {
                btn.textContent = `$${answerOptions[index]}`;
                btn.dataset.answer = answerOptions[index];
                btn.classList.remove('correct', 'incorrect');
                btn.disabled = false;
            });
            
            currentProblem = { num1, num2, operator, answer };
            return; // Exit early for money problems
    }
    
    currentProblem = { num1, num2, operator, answer };
    
    document.getElementById('num1').textContent = num1;
    document.getElementById('operator').textContent = operator;
    document.getElementById('num2').textContent = num2;
    document.getElementById('question-mark').textContent = '?';
    
    // Generate answer options with distractors
    const answerOptions = [answer];
    while (answerOptions.length < 3) {
        let wrongAnswer;
        
        // Check if this is a decimal problem
        const isDecimal = answer % 1 !== 0;
        
        if (isDecimal) {
            // For decimal problems, generate decimal distractors
            if (Math.random() < 0.4) {
                // Common mistake: off by 0.1
                wrongAnswer = Math.round((answer + (Math.random() < 0.5 ? 0.1 : -0.1)) * 100) / 100;
            } else if (Math.random() < 0.3) {
                // Common mistake: off by 1
                wrongAnswer = Math.round((answer + (Math.random() < 0.5 ? 1 : -1)) * 100) / 100;
            } else {
                // Random decimal wrong answer
                const range = Math.max(answer * 0.5, 10);
                wrongAnswer = Math.round((Math.random() * range) * 100) / 100;
            }
        } else {
            // For whole number problems
            if (Math.random() < 0.4) {
                // Common mistake: off by 1
                wrongAnswer = answer + (Math.random() < 0.5 ? 1 : -1);
            } else if (Math.random() < 0.3) {
                // Common mistake: off by 10
                wrongAnswer = answer + (Math.random() < 0.5 ? 10 : -10);
            } else {
                // Random wrong answer within reasonable range
                const range = Math.max(answer * 0.5, 50);
                wrongAnswer = Math.floor(Math.random() * range) + 1;
            }
        }
        
        if (wrongAnswer !== answer && wrongAnswer > 0 && !answerOptions.includes(wrongAnswer)) {
            answerOptions.push(wrongAnswer);
        }
    }
    
    // Shuffle answer options
    answerOptions.sort(() => Math.random() - 0.5);
    
    const answerBtns = document.querySelectorAll('.answer-btn');
    answerBtns.forEach((btn, index) => {
        btn.textContent = answerOptions[index];
        btn.dataset.answer = answerOptions[index];
        btn.classList.remove('correct', 'incorrect');
        btn.disabled = false;
    });
}

function checkAnswer(button) {
    if (!gameStarted) return;
    
    const selectedAnswer = parseFloat(button.dataset.answer);
    const isCorrect = Math.abs(selectedAnswer - currentProblem.answer) < 0.01; // Allow small rounding differences for decimals
    
    // Mark the selected button for review functionality
    document.querySelectorAll('.answer-btn').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    
    questionsAnswered++;
    
    if (isCorrect) {
        button.classList.add('correct');
        mathScore += 10;
        correctAnswers++;
        showMessage('🎉 Correct! Great job! 🎉', 'success');
    } else {
        button.classList.add('incorrect');
        showMessage(`Oops! The answer is ${currentProblem.answer}`, 'error');
    }
    
    updateMathScore();
    
    // Disable all answer buttons temporarily
    const answerBtns = document.querySelectorAll('.answer-btn');
    answerBtns.forEach(btn => btn.disabled = true);
    
    setTimeout(() => {
        if (currentQuestion < totalQuestions) {
            nextQuestion();
        } else {
            endGame();
        }
    }, 2000);
}

function nextQuestion() {
    currentQuestion++;
    updateDisplay();
    generateNewProblem();
}

function endGame() {
    clearInterval(gameTimer);
    gameStarted = false;
    
    const endTime = Date.now();
    const timeTaken = Math.floor((endTime - startTime) / 1000);
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;
    const accuracy = Math.round((correctAnswers / questionsAnswered) * 100);
    
    // Update results
    finalScoreElement.textContent = mathScore;
    questionsAnsweredElement.textContent = questionsAnswered;
    timeTakenElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    accuracyElement.textContent = accuracy;
    
    // Show results
    gameResults.style.display = 'block';
    newProblemBtn.style.display = 'none';
    
    showMessage('🎉 Math Challenge Complete! 🎉', 'success');
}

function resetGame() {
    // Reset all game variables
    mathScore = 0;
    currentQuestion = 1;
    timeRemaining = 30 * 60;
    gameStarted = false;
    questionsAnswered = 0;
    correctAnswers = 0;
    startTime = null;
    
    // Reset display
    updateDisplay();
    gameResults.style.display = 'none';
    startGameBtn.style.display = 'inline-block';
    newProblemBtn.style.display = 'none';
    
    // Clear timer
    clearInterval(gameTimer);
    
    // Reset problem display
    document.getElementById('num1').textContent = '5';
    document.getElementById('operator').textContent = '+';
    document.getElementById('num2').textContent = '3';
    
    // Reset answer buttons
    const answerBtns = document.querySelectorAll('.answer-btn');
    answerBtns.forEach(btn => {
        btn.textContent = '8';
        btn.dataset.answer = '8';
        btn.classList.remove('correct', 'incorrect');
        btn.disabled = false;
    });
}

function updateDisplay() {
    currentQuestionElement.textContent = currentQuestion;
    updateMathScore();
}

function updateMathScore() {
    mathScoreElement.textContent = mathScore;
}

// Writing Section functionality
function initializeWritingSection() {
    // Prevent multiple initializations
    if (writingSectionInitialized) {
        console.log('Writing section already initialized, skipping...');
        return;
    }
    
    console.log('=== INITIALIZING WRITING SECTION ===');
    console.log('practiceWords array:', practiceWords);
    console.log('practiceWords length:', practiceWords.length);
    console.log('currentWordIndex:', currentWordIndex);
    
    const newPromptBtn = document.getElementById('new-prompt');
    const newWordBtn = document.getElementById('new-word');
    const saveStoryBtn = document.getElementById('save-story');
    const clearStoryBtn = document.getElementById('clear-story');
    const wordElement = document.getElementById('practice-word');
    const wordIndexElement = document.getElementById('word-index');
    const wordTotalElement = document.getElementById('word-total');
    
    console.log('DOM elements found:');
    console.log('- newPromptBtn:', newPromptBtn);
    console.log('- newWordBtn:', newWordBtn);
    console.log('- saveStoryBtn:', saveStoryBtn);
    console.log('- clearStoryBtn:', clearStoryBtn);
    console.log('- wordElement:', wordElement);
    console.log('- wordIndexElement:', wordIndexElement);
    console.log('- wordTotalElement:', wordTotalElement);
    
    // Add event listeners
    if (newPromptBtn) {
        newPromptBtn.addEventListener('click', generateNewPrompt);
        console.log('✅ Event listener added to new-prompt button');
    } else {
        console.error('❌ new-prompt button not found!');
    }
    
    if (newWordBtn) {
        // Remove any existing event listeners by cloning the button
        const newWordBtnClone = newWordBtn.cloneNode(true);
        newWordBtn.parentNode.replaceChild(newWordBtnClone, newWordBtn);
        
        // Get the fresh button and add event listener
        const freshNewWordBtn = document.getElementById('new-word');
        if (freshNewWordBtn) {
            freshNewWordBtn.addEventListener('click', function(e) {
                console.log('🔍 NEW WORD BUTTON CLICKED - EVENT LISTENER');
                console.log('Button element:', e.target);
                console.log('Button ID:', e.target.id);
                console.log('Button text:', e.target.textContent);
                generateNewWord();
            });
            console.log('✅ Fresh event listener added to new-word button');
        } else {
            console.error('❌ Fresh new-word button not found after cloning!');
        }
    } else {
        console.error('❌ new-word button not found!');
    }
    
    // Add event listener for next-word button
    const nextWordBtnElement = document.getElementById('next-word');
    if (nextWordBtnElement) {
        nextWordBtnElement.addEventListener('click', function(e) {
            console.log('🔍 NEXT WORD BUTTON CLICKED');
            cycleToNextWord();
        });
        console.log('✅ Event listener added to next-word button');
    } else {
        console.error('❌ next-word button not found!');
    }
    
    if (saveStoryBtn) {
        saveStoryBtn.addEventListener('click', saveStory);
        console.log('✅ Event listener added to save-story button');
    } else {
        console.error('❌ save-story button not found!');
    }
    
    if (clearStoryBtn) {
        clearStoryBtn.addEventListener('click', clearStory);
        console.log('✅ Event listener added to clear-story button');
    }
    
    // Add event listener for AI writing feedback
    const getWritingFeedbackBtn = document.getElementById('get-writing-feedback');
    if (getWritingFeedbackBtn) {
        getWritingFeedbackBtn.addEventListener('click', getWritingFeedback);
        console.log('✅ Event listener added to get-writing-feedback button');
    } else {
        console.error('❌ get-writing-feedback button not found!');
    }
    
    // Initialize with first prompt and word
    console.log('Available story prompts:', storyPrompts.length);
    console.log('Available practice words:', practiceWords.length);
    console.log('First few practice words:', practiceWords.slice(0, 10));
    
    // Generate first prompt
    generateNewPrompt();
    
    // Initialize with a default word and set up for contextual word generation
    if (wordElement) {
        wordElement.textContent = "Ready for new words! 📚";
        console.log('✅ Initial word display set up');
    } else {
        console.error('❌ Word practice element not found!');
    }
    
    // Update debug info
    if (wordIndexElement) {
        wordIndexElement.textContent = '0';
        console.log('✅ Word index updated: 0');
    }
    if (wordTotalElement) {
        wordTotalElement.textContent = '0';
        console.log('✅ Word total updated: 0');
    }
    
    // Update debug info display
    const debugWordIndexElement = document.getElementById('debug-word-index');
    const debugWordTotalElement = document.getElementById('debug-word-total');
    if (debugWordIndexElement) {
        debugWordIndexElement.textContent = '0';
    }
    if (debugWordTotalElement) {
        debugWordTotalElement.textContent = '0';
    }
    
    // Hide the Next Word button initially
    const nextWordBtnInitial = document.getElementById('next-word');
    if (nextWordBtnInitial) {
        nextWordBtnInitial.style.display = 'none';
    }
    
    // Mark as initialized
    writingSectionInitialized = true;
    console.log('=== WRITING SECTION INITIALIZATION COMPLETE ===');
}

function generateNewPrompt() {
    currentPromptIndex = (currentPromptIndex + 1) % storyPrompts.length;
    const promptElement = document.getElementById('story-prompt');
    if (promptElement) {
        promptElement.textContent = storyPrompts[currentPromptIndex];
        addScore(2);
        showMessage("New story idea! ✨", "success");
    } else {
        console.error('Story prompt element not found!');
    }
}

function generateNewWord() {
    console.log('=== GENERATE NEW WORD CALLED ===');
    
    // Get current story prompt to generate contextually relevant words
    const promptElement = document.getElementById('story-prompt');
    const currentPrompt = promptElement ? promptElement.textContent : '';
    
    console.log('Current story prompt:', currentPrompt);
    
    // Generate 5 contextually relevant words based on the story idea
    const contextualWords = generateContextualWords(currentPrompt);
    
    if (contextualWords.length === 0) {
        console.error('❌ No contextual words generated!');
        const wordElement = document.getElementById('practice-word');
        if (wordElement) {
            wordElement.textContent = "No words available.";
        }
        return;
    }
    
    // Display the first contextual word
    const wordElement = document.getElementById('practice-word');
    if (wordElement) {
        wordElement.textContent = contextualWords[0];
        console.log('✅ Contextual word displayed:', contextualWords[0]);
        
        // Store the contextual words for cycling through them
        window.currentContextualWords = contextualWords;
        window.currentContextualWordIndex = 0;
        
        addScore(1);
        showMessage("New contextual words generated! 📚", "success");
        
        // Update debug info
        const wordIndexElement = document.getElementById('word-index');
        if (wordIndexElement) {
            wordIndexElement.textContent = '1';
        }
        
        // Update word total
        const wordTotalElement = document.getElementById('word-total');
        if (wordTotalElement) {
            wordTotalElement.textContent = contextualWords.length;
        }
        
        // Show the Next Word button
        const nextWordBtn = document.getElementById('next-word');
        if (nextWordBtn) {
            nextWordBtn.style.display = 'inline-block';
        }
        
        // Show all 5 words in a message
        const wordList = contextualWords.join(', ');
        showMessage(`Generated words: ${wordList}`, "info");
        
        // Show the all words display
        const allWordsDisplay = document.getElementById('all-words-display');
        const wordsList = document.getElementById('words-list');
        if (allWordsDisplay && wordsList) {
            wordsList.innerHTML = contextualWords.map((word, index) => 
                `<span style="display: inline-block; margin: 2px 5px; padding: 3px 8px; background: ${index === 0 ? '#4CAF50' : '#e0e0e0'}; color: ${index === 0 ? 'white' : '#333'}; border-radius: 4px; font-weight: ${index === 0 ? 'bold' : 'normal'};">
                    ${index + 1}. ${word}
                </span>`
            ).join('');
            allWordsDisplay.style.display = 'block';
        }
        
        // Update debug info display
        const debugWordIndexElement = document.getElementById('debug-word-index');
        const debugWordTotalElement = document.getElementById('debug-word-total');
        if (debugWordIndexElement) {
            debugWordIndexElement.textContent = '1';
        }
        if (debugWordTotalElement) {
            debugWordTotalElement.textContent = contextualWords.length;
        }
        
    } else {
        console.error('❌ Word practice element not found!');
    }
    
    console.log('=== GENERATE NEW WORD COMPLETE ===');
}

// Function to generate contextually relevant words based on story prompt
function generateContextualWords(storyPrompt) {
    const words = [];
    
    // Convert prompt to lowercase for easier matching
    const promptLower = storyPrompt.toLowerCase();
    
    // Define word categories based on common story themes
    const wordCategories = {
        // Technology and modern life
        'mobile': ['technology', 'device', 'screen', 'digital', 'connect'],
        'phone': ['communication', 'call', 'text', 'message', 'contact'],
        'school': ['education', 'learning', 'classroom', 'teacher', 'student'],
        'cook': ['kitchen', 'recipe', 'ingredient', 'prepare', 'delicious'],
        'zoo': ['animal', 'wildlife', 'conservation', 'habitat', 'species'],
        'recess': ['play', 'break', 'fun', 'activity', 'energy'],
        'homework': ['study', 'assignment', 'practice', 'knowledge', 'improvement'],
        
        // Health and wellness
        'healthy': ['wellness', 'nutrition', 'exercise', 'strength', 'vitality'],
        'winter': ['season', 'cold', 'warmth', 'comfort', 'protection'],
        
        // Nature and science
        'butterfly': ['insect', 'transformation', 'beauty', 'flight', 'nature'],
        'life': ['existence', 'growth', 'change', 'journey', 'experience'],
        'cycle': ['pattern', 'repetition', 'process', 'evolution', 'development'],
        
        // Reading and knowledge
        'reading': ['literature', 'imagination', 'knowledge', 'story', 'adventure'],
        'friend': ['companionship', 'trust', 'loyalty', 'support', 'kindness'],
        
        // Emergency services
        'firefighter': ['bravery', 'rescue', 'hero', 'emergency', 'safety'],
        
        // Fantasy and imagination
        'invisible': ['hidden', 'secret', 'mystery', 'power', 'ability'],
        'superpower': ['strength', 'ability', 'special', 'unique', 'extraordinary'],
        'dragon': ['mythical', 'powerful', 'magical', 'creature', 'legendary'],
        'robot': ['artificial', 'intelligence', 'machine', 'future', 'automation'],
        'time': ['past', 'future', 'moment', 'memory', 'history'],
        'travel': ['journey', 'adventure', 'exploration', 'discovery', 'experience'],
        'secret': ['hidden', 'mystery', 'private', 'confidential', 'unknown'],
        'door': ['entrance', 'passage', 'opening', 'opportunity', 'gateway'],
        'bookshelf': ['knowledge', 'stories', 'imagination', 'learning', 'wisdom'],
        'fly': ['freedom', 'movement', 'height', 'sky', 'independence'],
        'world': ['planet', 'place', 'environment', 'society', 'existence'],
        'surprise': ['unexpected', 'amazing', 'wonderful', 'shock', 'delight'],
        'memory': ['recollection', 'past', 'experience', 'remembrance', 'nostalgia']
    };
    
    // Find relevant categories based on prompt keywords
    const relevantCategories = [];
    for (const [keyword, categoryWords] of Object.entries(wordCategories)) {
        if (promptLower.includes(keyword)) {
            relevantCategories.push(...categoryWords);
        }
    }
    
    // Add some general writing vocabulary
    const generalWords = ['creative', 'imaginative', 'descriptive', 'engaging', 'interesting'];
    
    // Combine relevant and general words, remove duplicates, and shuffle
    let allWords = [...new Set([...relevantCategories, ...generalWords])];
    
    // Shuffle the words
    allWords = shuffleArray(allWords);
    
    // Return first 5 words
    return allWords.slice(0, 5);
}

// Function to shuffle an array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Function to cycle to the next word in the generated list
function cycleToNextWord() {
    if (!window.currentContextualWords || window.currentContextualWords.length === 0) {
        console.log('No contextual words available');
        return;
    }
    
    // Move to next word
    window.currentContextualWordIndex = (window.currentContextualWordIndex + 1) % window.currentContextualWords.length;
    const nextWord = window.currentContextualWords[window.currentContextualWordIndex];
    
    // Update the display
    const wordElement = document.getElementById('practice-word');
    if (wordElement) {
        wordElement.textContent = nextWord;
        console.log('✅ Cycled to next word:', nextWord);
        
        // Update word index display
        const wordIndexElement = document.getElementById('word-index');
        if (wordIndexElement) {
            wordIndexElement.textContent = window.currentContextualWordIndex + 1;
        }
        
        // Update debug info display
        const debugWordIndexElement = document.getElementById('debug-word-index');
        if (debugWordIndexElement) {
            debugWordIndexElement.textContent = window.currentContextualWordIndex + 1;
        }
        
        // Update the words display to highlight current word
        const wordsList = document.getElementById('words-list');
        if (wordsList && window.currentContextualWords) {
            wordsList.innerHTML = window.currentContextualWords.map((word, index) => 
                `<span style="display: inline-block; margin: 2px 5px; padding: 3px 8px; background: ${index === window.currentContextualWordIndex ? '#4CAF50' : '#e0e0e0'}; color: ${index === window.currentContextualWordIndex ? 'white' : '#333'}; border-radius: 4px; font-weight: ${index === window.currentContextualWordIndex ? 'bold' : 'normal'};">
                    ${index + 1}. ${word}
                </span>`
            ).join('');
        }
        
        // Add score for practicing
        addScore(1);
        showMessage(`Now practice: ${nextWord} 📝`, "success");
    }
}

// Function to manually set a specific word for testing
function setSpecificWord(wordIndex) {
    if (wordIndex >= 0 && wordIndex < practiceWords.length) {
        currentWordIndex = wordIndex;
        const wordElement = document.getElementById('practice-word');
        if (wordElement) {
            wordElement.textContent = practiceWords[wordIndex];
            console.log('Manually set word to:', practiceWords[wordIndex]);
            
            // Update debug info
            const wordIndexElement = document.getElementById('word-index');
            if (wordIndexElement) wordIndexElement.textContent = currentWordIndex;
        }
    }
}

// Function to log all practice words for debugging
function logAllPracticeWords() {
    console.log('=== ALL PRACTICE WORDS ===');
    practiceWords.forEach((word, index) => {
        console.log(`${index}: ${word}`);
    });
    console.log('=== END PRACTICE WORDS ===');
}

// Simple test function to check current state
function testWordPractice() {
    console.log('=== TESTING WORD PRACTICE SYSTEM ===');
    console.log('Current contextual words:', window.currentContextualWords || 'None generated yet');
    console.log('Current contextual word index:', window.currentContextualWordIndex || 'Not set');
    console.log('Current word element text:', document.getElementById('practice-word') ? document.getElementById('practice-word').textContent : 'Element not found');
    console.log('Word index element text:', document.getElementById('word-index') ? document.getElementById('word-index').textContent : 'Element not found');
    console.log('Word total element text:', document.getElementById('word-total') ? document.getElementById('word-total').textContent : 'Element not found');
    console.log('Debug word index element text:', document.getElementById('debug-word-index') ? document.getElementById('debug-word-index').textContent : 'Element not found');
    console.log('Debug word total element text:', document.getElementById('debug-word-total') ? document.getElementById('debug-word-total').textContent : 'Element not found');
    console.log('=== TEST COMPLETE ===');
}

// Make functions available globally for console testing
window.testWordPractice = testWordPractice;
window.setSpecificWord = setSpecificWord;
window.logAllPracticeWords = logAllPracticeWords;
window.generateNewWord = generateNewWord; // Make generateNewWord globally accessible

// Simple test function to verify button functionality
window.testButtonClick = function() {
    console.log('=== TESTING BUTTON CLICK ===');
    const button = document.getElementById('new-word');
    if (button) {
        console.log('Button found, attempting to click...');
        button.click();
        console.log('Button click triggered');
    } else {
        console.error('Button not found!');
    }
};

// Function to verify the current word display
window.verifyWordDisplay = function() {
    console.log('=== VERIFYING WORD DISPLAY ===');
    const wordElement = document.getElementById('practice-word');
    const wordIndexElement = document.getElementById('word-index');
    const wordTotalElement = document.getElementById('word-total');
    const debugWordIndexElement = document.getElementById('debug-word-index');
    const debugWordTotalElement = document.getElementById('debug-word-total');
    
    console.log('Word element:', wordElement);
    console.log('Current displayed word:', wordElement ? wordElement.textContent : 'NOT FOUND');
    console.log('Word index element:', wordIndexElement);
    console.log('Current word index:', wordIndexElement ? wordIndexElement.textContent : 'NOT FOUND');
    console.log('Word total element:', wordTotalElement);
    console.log('Total words:', wordTotalElement ? wordTotalElement.textContent : 'NOT FOUND');
    console.log('Debug word index element:', debugWordIndexElement);
    console.log('Debug word index:', debugWordIndexElement ? debugWordIndexElement.textContent : 'NOT FOUND');
    console.log('Debug word total element:', debugWordTotalElement);
    console.log('Debug word total:', debugWordTotalElement ? debugWordTotalElement.textContent : 'NOT FOUND');
    console.log('JavaScript currentContextualWords:', window.currentContextualWords || 'None');
    console.log('JavaScript currentContextualWordIndex:', window.currentContextualWordIndex || 'Not set');
    
    console.log('=== VERIFICATION COMPLETE ===');
};

window.testNewWordButton = function() {
    console.log('=== TESTING NEW WORD BUTTON DIRECTLY ===');
    const button = document.getElementById('new-word');
    if (button) {
        console.log('Button found:', button);
        console.log('Button ID:', button.id);
        console.log('Button text:', button.textContent);
        console.log('Button onclick:', button.onclick);
        console.log('Button event listeners:', button);
        
        // Try to trigger the click manually
        console.log('Attempting to trigger click manually...');
        button.click();
    } else {
        console.error('Button not found!');
    }
};

function saveStory() {
    const storyText = document.getElementById('story-text').value;
    if (storyText.trim()) {
        // In a real app, you might save to localStorage or send to a server
        localStorage.setItem('emma_story_' + Date.now(), storyText);
        addScore(5);
        showMessage("Story saved! Great writing! 💾", "success");
        playSound('correct');
    } else {
        showMessage("Write something first! ✍️", "info");
    }
}

function clearStory() {
    document.getElementById('story-text').value = '';
    showMessage("Story cleared! Ready for a new adventure! 🗑️", "info");
}

function goBackToHome() {
    // Reset math game state
    if (gameStarted) {
        if (confirm("Are you sure you want to go back? Your current progress will be lost.")) {
            resetGame();
            showSection('home');
            // Update active button
            document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelector('[data-section="home"]').classList.add('active');
        }
    } else {
        showSection('home');
        // Update active button
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-section="home"]').classList.add('active');
    }
}





// Utility functions
function updateScore() {
    scoreElement.textContent = score;
}

function addScore(points) {
    score += points;
    updateScore();
}

function showMessage(message, type) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#4ecdc4' : '#ff6b6b'};
        color: white;
        padding: 15px 30px;
        border-radius: 25px;
        font-size: 1.2rem;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(messageDiv);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 3000);
}



// Add some fun sound effects (optional)
function playSound(type) {
    // This is a placeholder for sound effects
    // You can add actual sound files later if desired
    console.log(`Playing ${type} sound`);
}

// Add keyboard shortcuts for accessibility
document.addEventListener('keydown', function(e) {
    if (e.key === 'h' || e.key === 'H') {
        showSection('home');
        document.querySelector('[data-section="home"]').classList.add('active');
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-section="home"]').classList.add('active');
    }
});

// Global click handler for the new-word button as a backup
document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'new-word') {
        console.log('🔍 NEW WORD BUTTON CLICKED - GLOBAL HANDLER');
        console.log('Button element:', e.target);
        console.log('Button ID:', e.target.id);
        console.log('Button text:', e.target.textContent);
        generateNewWord();
    }
});

// Year Dropdown Functionality
function initializeYearDropdown() {
    const dropdownBtn = document.getElementById('yearDropdownBtn');
    const dropdownContent = document.getElementById('yearDropdownContent');
    const yearOptions = document.querySelectorAll('.year-option');
    const selectedYearDisplay = document.getElementById('selectedYearDisplay');
    
    let selectedYear = null;
    
    // Toggle dropdown when button is clicked
    dropdownBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        dropdownContent.classList.toggle('show');
        dropdownBtn.classList.toggle('active');
    });
    
    // Handle year selection
    yearOptions.forEach(option => {
        option.addEventListener('click', function() {
            const year = this.getAttribute('data-year');
            const yearText = this.querySelector('h4').textContent;
            const yearIcon = this.querySelector('.year-icon').textContent;
            
            // Update selected year
            selectedYear = year;
            
            // Update button text
            dropdownBtn.querySelector('span:first-child').textContent = `${yearIcon} ${yearText}`;
            
            // Hide dropdown
            dropdownContent.classList.remove('show');
            dropdownBtn.classList.remove('active');
            
            // Show selected year display
            selectedYearDisplay.querySelector('.selected-year-icon').textContent = yearIcon;
            selectedYearDisplay.querySelector('.selected-year-text').textContent = `${yearText} selected!`;
            selectedYearDisplay.style.display = 'block';
            
            // Add visual feedback
            addScore(5); // Give 5 points for selecting a year level
            showMessage(`Great choice! ${yearText} is perfect for you! 🌟`, 'success');
            
            // Store selection in localStorage
            localStorage.setItem('selectedYear', year);
            
            // Update math and writing content based on year level
            updateContentForYearLevel(year);
        });
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!dropdownBtn.contains(e.target) && !dropdownContent.contains(e.target)) {
            dropdownContent.classList.remove('show');
            dropdownBtn.classList.remove('active');
        }
    });
    
    // Close dropdown on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            dropdownContent.classList.remove('show');
            dropdownBtn.classList.remove('active');
        }
    });
    
    // Load previously selected year if available
    const savedYear = localStorage.getItem('selectedYear');
    if (savedYear) {
        const savedOption = document.querySelector(`[data-year="${savedYear}"]`);
        if (savedOption) {
            const yearText = savedOption.querySelector('h4').textContent;
            const yearIcon = savedOption.querySelector('.year-icon').textContent;
            
            dropdownBtn.querySelector('span:first-child').textContent = `${yearIcon} ${yearText}`;
            selectedYear = savedYear;
            
            selectedYearDisplay.querySelector('.selected-year-icon').textContent = yearIcon;
            selectedYearDisplay.querySelector('.selected-year-text').textContent = `${yearText} selected!`;
            selectedYearDisplay.style.display = 'block';
            
            updateContentForYearLevel(savedYear);
        }
    }
}

function updateContentForYearLevel(year) {
    // This function can be expanded to customize content based on year level
    console.log(`Content updated for Year ${year}`);
    
    // Example: You could adjust difficulty levels, content themes, etc.
    // For now, we'll just log the selection
    if (year >= 3 && year <= 6) {
        console.log('Primary school level - Basic to intermediate content');
    } else if (year >= 7 && year <= 10) {
        console.log('High school level - Intermediate to advanced content');
    } else if (year >= 11 && year <= 13) {
        console.log('Senior high school level - Advanced content');
    }
}

// ChatGPT Integration Functions

// Initialize ChatGPT functionality
function initializeChatGPT() {
    // Check if API key is stored
    const storedApiKey = localStorage.getItem('openai_api_key');
    if (storedApiKey) {
        openaiApiKey = storedApiKey;
        isChatGPTEnabled = true;
        updateChatGPTStatus();
        enableChatGPTButtons();
        showMessage('ChatGPT is ready! 🤖', 'success');
    }
    
    // ChatGPT controls are now directly in the HTML Settings section
    // Just add event listeners
    addChatGPTEventListeners();
}



// Add event listeners for ChatGPT controls
function addChatGPTEventListeners() {
    const saveApiKeyBtn = document.getElementById('save-api-key');
    const clearApiKeyBtn = document.getElementById('clear-api-key');
    const generateAiMathBtn = document.getElementById('generate-ai-math');
    const getMathHelpBtn = document.getElementById('get-math-help');
    const reviewAnswerBtn = document.getElementById('review-answer');
    
    if (saveApiKeyBtn) {
        saveApiKeyBtn.addEventListener('click', saveApiKey);
    }
    
    if (clearApiKeyBtn) {
        clearApiKeyBtn.addEventListener('click', clearApiKey);
    }
    
    if (generateAiMathBtn) {
        generateAiMathBtn.addEventListener('click', generateAIMathQuestion);
    }
    
    if (getMathHelpBtn) {
        getMathHelpBtn.addEventListener('click', getMathHelp);
    }
    
    if (reviewAnswerBtn) {
        reviewAnswerBtn.addEventListener('click', reviewAnswer);
    }
}

// Save OpenAI API key
function saveApiKey() {
    const apiKeyInput = document.getElementById('api-key-input');
    const apiKey = apiKeyInput.value.trim();
    
    if (apiKey) {
        openaiApiKey = apiKey;
        localStorage.setItem('openai_api_key', apiKey);
        isChatGPTEnabled = true;
        
        // Update UI
        updateChatGPTStatus();
        enableChatGPTButtons();
        
        showMessage('API key saved! ChatGPT is now enabled! 🤖', 'success');
        apiKeyInput.value = '';
    } else {
        showMessage('Please enter a valid API key! 🔑', 'error');
    }
}

// Clear OpenAI API key
function clearApiKey() {
    openaiApiKey = null;
    localStorage.removeItem('openai_api_key');
    isChatGPTEnabled = false;
    
    // Update UI
    updateChatGPTStatus();
    disableChatGPTButtons();
    
    showMessage('API key cleared! ChatGPT is now disabled! 🚫', 'info');
}

// Update ChatGPT status display
function updateChatGPTStatus() {
    const statusElement = document.getElementById('chatgpt-status');
    if (statusElement) {
        statusElement.innerHTML = isChatGPTEnabled ? '✅ Connected' : '❌ Not Connected';
        statusElement.className = isChatGPTEnabled ? 'chatgpt-status connected' : 'chatgpt-status disconnected';
    }
}

// Enable ChatGPT buttons
function enableChatGPTButtons() {
    const buttons = ['generate-ai-math', 'get-math-help', 'review-answer'];
    buttons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.disabled = false;
        }
    });
    
    // Enable writing feedback button separately
    const writingFeedbackBtn = document.getElementById('get-writing-feedback');
    if (writingFeedbackBtn) {
        writingFeedbackBtn.disabled = false;
    }
}

// Disable ChatGPT buttons
function disableChatGPTButtons() {
    const buttons = ['generate-ai-math', 'get-math-help', 'review-answer'];
    buttons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.disabled = true;
        }
    });
    
    // Disable writing feedback button separately
    const writingFeedbackBtn = document.getElementById('get-writing-feedback');
    if (writingFeedbackBtn) {
        writingFeedbackBtn.disabled = true;
    }
}

// Generate AI math question
async function generateAIMathQuestion() {
    if (!isChatGPTEnabled || !openaiApiKey) {
        showMessage('Please connect ChatGPT first! 🔑', 'error');
        return;
    }
    
    showMessage('Generating AI math question... 🤖', 'info');
    
    try {
        const selectedYear = localStorage.getItem('selectedYear') || '4';
        const prompt = `Generate a Year ${selectedYear} level math question (Australian curriculum) with the following format:
        
        Question: [The math problem]
        Options: [4 multiple choice options, one correct]
        Correct Answer: [The correct answer]
        Explanation: [Brief explanation of how to solve it]
        
        Make it engaging and appropriate for a ${selectedYear} year old student. Include different types of problems like addition, subtraction, multiplication, division, or word problems.`;
        
        const response = await callChatGPT(prompt);
        
        if (response) {
            displayChatGPTOutput(response, 'AI Math Question Generated! 🧠');
            addScore(3); // Give points for using AI
        }
    } catch (error) {
        console.error('Error generating AI math question:', error);
        showMessage('Failed to generate AI question. Please try again! ❌', 'error');
    }
}

// Get math help
async function getMathHelp() {
    if (!isChatGPTEnabled || !openaiApiKey) {
        showMessage('Please connect ChatGPT first! 🔑', 'error');
        return;
    }
    
    const currentProblem = getCurrentMathProblem();
    if (!currentProblem) {
        showMessage('No math problem to get help with! Start a math challenge first! 🔢', 'info');
        return;
    }
    
    showMessage('Getting AI math help... 💡', 'info');
    
    try {
        const prompt = `I'm a student working on this math problem: ${currentProblem.num1} ${currentProblem.operator} ${currentProblem.num2} = ?
        
        Can you give me a helpful hint or explain the first step to solve this problem? Don't give me the answer directly, just guide me in the right direction.`;
        
        const response = await callChatGPT(prompt);
        
        if (response) {
            displayChatGPTOutput(response, 'Math Help from AI! 💡');
            addScore(2); // Give points for getting help
        }
    } catch (error) {
        console.error('Error getting math help:', error);
        showMessage('Failed to get math help. Please try again! ❌', 'error');
    }
}

// Review answer
async function reviewAnswer() {
    if (!isChatGPTEnabled || !openaiApiKey) {
        showMessage('Please connect ChatGPT first! 🔑', 'error');
        return;
    }
    
    const currentProblem = getCurrentMathProblem();
    if (!currentProblem) {
        showMessage('No math problem to review! Start a math challenge first! 🔢', 'info');
        return;
    }
    
    // Get user's answer from the selected button
    const selectedButton = document.querySelector('.answer-btn.selected');
    if (!selectedButton) {
        showMessage('Please select an answer first! 🎯', 'info');
        return;
    }
    
    const userAnswer = parseFloat(selectedButton.dataset.answer);
    const isCorrect = Math.abs(userAnswer - currentProblem.answer) < 0.01;
    
    showMessage('Reviewing your answer... 📝', 'info');
    
    try {
        const prompt = `I'm a student who answered this math problem: ${currentProblem.num1} ${currentProblem.operator} ${currentProblem.num2} = ?
        
        My answer was: ${userAnswer}
        The correct answer is: ${currentProblem.answer}
        Was I correct? ${isCorrect ? 'Yes' : 'No'}
        
        Please give me helpful feedback on my answer. If I was wrong, explain why and how to get the correct answer. If I was right, congratulate me and maybe suggest a similar problem to practice.`;
        
        const response = await callChatGPT(prompt);
        
        if (response) {
            displayChatGPTOutput(response, 'Answer Review from AI! 📝');
            addScore(2); // Give points for getting feedback
        }
    } catch (error) {
        console.error('Error reviewing answer:', error);
        showMessage('Failed to review answer. Please try again! ❌', 'error');
    }
}

// Get current math problem
function getCurrentMathProblem() {
    if (!gameStarted || !currentProblem) {
        return null;
    }
    return currentProblem;
}

// Call ChatGPT API
async function callChatGPT(prompt) {
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${openaiApiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful math tutor for Australian school students. Be encouraging, clear, and age-appropriate in your explanations.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content;
        
    } catch (error) {
        console.error('Error calling ChatGPT:', error);
        throw error;
    }
}

// Display ChatGPT output
function displayChatGPTOutput(content, title = '🤖 AI Response') {
    const outputDiv = document.getElementById('chatgpt-output');
    const responseDiv = document.getElementById('ai-response');
    const titleElement = document.getElementById('ai-response-title');
    
    if (titleElement) {
        titleElement.textContent = title;
    }
    
    // Format the content to highlight the score if present
    let formattedContent = content;
    if (content.includes('SCORE:')) {
        // Extract and highlight the score
        const scoreMatch = content.match(/SCORE:\s*(\d+)\/100/i);
        if (scoreMatch) {
            const score = scoreMatch[1];
            const scoreHtml = `<div class="score-display">
                <span class="score-label">Overall Score:</span>
                <span class="score-value">${score}/100</span>
            </div>`;
            
            // Replace the score line with styled HTML
            formattedContent = content.replace(
                /SCORE:\s*\d+\/100/i,
                scoreHtml
            );
        }
    }
    
    responseDiv.innerHTML = formattedContent;
    outputDiv.style.display = 'block';
    
    // Scroll to the output
    outputDiv.scrollIntoView({ behavior: 'smooth' });
}

// Close ChatGPT output
function closeChatGPTOutput() {
    const outputContainer = document.getElementById('chatgpt-output');
    if (outputContainer) {
        outputContainer.style.display = 'none';
    }
}

// Writing Feedback with ChatGPT
async function getWritingFeedback() {
    if (!isChatGPTEnabled || !openaiApiKey) {
        showMessage('Please connect ChatGPT first! 🔑', 'error');
        return;
    }
    
    const storyText = document.getElementById('story-text').value.trim();
    if (!storyText) {
        showMessage('Please write a story first! ✍️', 'info');
        return;
    }
    
    showMessage('Getting AI writing feedback... 🤖', 'info');
    
    try {
        const selectedYear = localStorage.getItem('selectedYear') || '4';
        const prompt = `I'm a Year ${selectedYear} student and I wrote this story. Please provide professional, educational feedback on:

1. **Overall Score**: Provide a numerical score out of 100 based on the quality of the writing for Year ${selectedYear} level
2. **Strengths**: Identify specific writing techniques and elements that demonstrate good writing skills
3. **Areas for Improvement**: Point out specific aspects that could be enhanced with concrete examples
4. **Writing Techniques**: Suggest advanced writing strategies appropriate for Year ${selectedYear} level
5. **Language and Structure**: Provide specific feedback on grammar, vocabulary, sentence structure, and narrative flow
6. **Educational Growth**: Recommend specific learning objectives and next steps for writing development

Here's my story:
${storyText}

Please provide structured, professional feedback that would be appropriate for a teacher's assessment. Focus on constructive criticism and specific, actionable advice. Keep feedback under 250 words and maintain an educational tone. 

IMPORTANT: Start your response with "SCORE: [X]/100" where [X] is the numerical score you assign.`;
        
        const response = await callChatGPT(prompt);
        
        if (response) {
            displayChatGPTOutput(response, 'Professional Writing Assessment 📝');
            addScore(3); // Give points for getting feedback
        }
    } catch (error) {
        console.error('Error getting writing feedback:', error);
        showMessage('Failed to get writing feedback. Please try again! ❌', 'error');
    }
}
