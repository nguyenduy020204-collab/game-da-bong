const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game Constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms per frame

// Colors (matching CSS)
const COLOR_BG = 'rgba(11, 12, 16, 0.2)';
const COLOR_SNAKE = '#66fcf1';
const COLOR_FOOD = '#ff007f';

// Game State
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('neonSnakeHighScore') || 0;
let gameLoop;
let isGameOver = false;
let isGameRunning = false;

// Initialize High Score
highScoreElement.textContent = highScore;

// Event Listeners
document.addEventListener('keydown', changeDirection);
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

function startGame() {
    // Reset state
    snake = [
        { x: Math.floor(TILE_COUNT / 2), y: Math.floor(TILE_COUNT / 2) }
    ];
    dx = 0;
    dy = -1; // Initially moving up
    score = 0;
    scoreElement.textContent = score;
    isGameOver = false;
    isGameRunning = true;
    
    placeFood();

    // UI Updates
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');

    // Clear previous loop if any
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(runGame, GAME_SPEED);
}

function runGame() {
    if (isGameOver) return;

    // Movement
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall Collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Self Collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Food Collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('neonSnakeHighScore', highScore);
        }
        placeFood();
    } else {
        snake.pop(); // Remove tail if no food eaten
    }

    draw();
}

function draw() {
    // Clear canvas with slight trail effect
    ctx.fillStyle = COLOR_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = 'rgba(102, 252, 241, 0.05)';
    for(let i=0; i<TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }

    // Draw Food
    ctx.fillStyle = COLOR_FOOD;
    ctx.shadowBlur = 15;
    ctx.shadowColor = COLOR_FOOD;
    ctx.fillRect(food.x * GRID_SIZE, food.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);

    // Draw Snake
    ctx.fillStyle = COLOR_SNAKE;
    ctx.shadowBlur = 10;
    ctx.shadowColor = COLOR_SNAKE;
    
    snake.forEach((part, index) => {
        // Head is slightly brighter
        if (index === 0) {
            ctx.fillStyle = '#ffffff';
        } else {
            ctx.fillStyle = COLOR_SNAKE;
        }
        ctx.fillRect(part.x * GRID_SIZE, part.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
    });

    // Reset shadow for next frame
    ctx.shadowBlur = 0;
}

function placeFood() {
    let newFoodPosition;
    let isOccupied = true;
    
    while(isOccupied) {
        newFoodPosition = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };
        
        // Check if food spawns on snake
        isOccupied = snake.some(part => part.x === newFoodPosition.x && part.y === newFoodPosition.y);
    }
    
    food = newFoodPosition;
}

function changeDirection(event) {
    if (!isGameRunning) {
        if (event.code === 'Space') {
            startGame();
        }
        return;
    }

    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    const keyPressed = event.keyCode;
    
    // Prevent default scrolling for arrow keys
    if([37, 38, 39, 40, 32].indexOf(keyPressed) > -1) {
        event.preventDefault();
    }

    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = 1;
    }
}

function gameOver() {
    isGameOver = true;
    isGameRunning = false;
    clearInterval(gameLoop);
    
    finalScoreElement.textContent = score;
    gameOverScreen.classList.add('active');
}

// Initial draw sequence (background only)
ctx.fillStyle = '#0b0c10';
ctx.fillRect(0, 0, canvas.width, canvas.height);
