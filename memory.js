const gridContainer = document.querySelector('.grid-container');
const movesElement = document.getElementById('moves');
const timeElement = document.getElementById('time');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const winModal = document.getElementById('win-modal');
const finalMovesElement = document.getElementById('final-moves');
const finalTimeElement = document.getElementById('final-time');

// Emojis for the cards
const emojis = ['🚀', '🛸', '🌌', '👾', '☄️', '🌙', '🌟', '🌍'];
let cards = [...emojis, ...emojis]; 

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let time = 0;
let timer = null;
let matchedPairs = 0;

function initGame() {
    // Reset Variables
    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;
    moves = 0;
    time = 0;
    matchedPairs = 0;
    
    // Update UI
    movesElement.textContent = moves;
    timeElement.textContent = `${time}s`;
    winModal.classList.remove('active');
    
    // Stop Timer
    if (timer) clearInterval(timer);
    timer = null;

    // Shuffle Cards
    cards.sort(() => Math.random() - 0.5);

    // Clear Grid
    gridContainer.innerHTML = '';

    // Generate Cards
    cards.forEach(emoji => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        cardElement.dataset.emoji = emoji;

        const frontFace = document.createElement('div');
        frontFace.classList.add('card-front');

        const backFace = document.createElement('div');
        backFace.classList.add('card-back');
        backFace.textContent = emoji;

        cardElement.appendChild(frontFace);
        cardElement.appendChild(backFace);
        
        cardElement.addEventListener('click', flipCard);
        
        gridContainer.appendChild(cardElement);
    });
}

function startTimer() {
    if (!timer) {
        timer = setInterval(() => {
            time++;
            timeElement.textContent = `${time}s`;
        }, 1000);
    }
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    startTimer();

    this.classList.add('flipped');

    if (!hasFlippedCard) {
        // First click
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    // Second click
    secondCard = this;
    moves++;
    movesElement.textContent = moves;
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    matchedPairs++;
    
    resetBoard();
    
    if (matchedPairs === emojis.length) {
        gameOver();
    }
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetBoard();
    }, 1000);
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

function gameOver() {
    clearInterval(timer);
    setTimeout(() => {
        finalMovesElement.textContent = moves;
        finalTimeElement.textContent = `${time}s`;
        winModal.classList.add('active');
    }, 500);
}

restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// Start game on load
initGame();
