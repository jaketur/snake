const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const gameOverEl = document.getElementById('game-over');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
let gameLoop = null;
let gameRunning = false;

highScoreEl.textContent = highScore;

function initGame() {
  snake = [
    { x: Math.floor(TILE_COUNT / 2), y: Math.floor(TILE_COUNT / 2) },
    { x: Math.floor(TILE_COUNT / 2) - 1, y: Math.floor(TILE_COUNT / 2) },
    { x: Math.floor(TILE_COUNT / 2) - 2, y: Math.floor(TILE_COUNT / 2) },
  ];
  dx = 1;
  dy = 0;
  score = 0;
  scoreEl.textContent = score;
  gameOverEl.classList.add('hidden');
  spawnFood();
}

function spawnFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
  } while (snake.some(seg => seg.x === newFood.x && seg.y === newFood.y));
  food = newFood;
}

function draw() {
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= TILE_COUNT; i++) {
    ctx.beginPath();
    ctx.moveTo(i * GRID_SIZE, 0);
    ctx.lineTo(i * GRID_SIZE, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * GRID_SIZE);
    ctx.lineTo(canvas.width, i * GRID_SIZE);
    ctx.stroke();
  }

  // Food
  ctx.fillStyle = '#e94560';
  ctx.shadowColor = '#e94560';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(
    food.x * GRID_SIZE + GRID_SIZE / 2,
    food.y * GRID_SIZE + GRID_SIZE / 2,
    GRID_SIZE / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0;

  // Snake
  snake.forEach((seg, i) => {
    const gradient = ctx.createLinearGradient(0, 0, GRID_SIZE, GRID_SIZE);
    gradient.addColorStop(0, i === 0 ? '#4ade80' : '#22c55e');
    gradient.addColorStop(1, i === 0 ? '#22c55e' : '#16a34a');
    ctx.fillStyle = gradient;
    ctx.fillRect(seg.x * GRID_SIZE + 1, seg.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
    if (i === 0) {
      ctx.fillStyle = '#0d1b2a';
      const eyeSize = 3;
      const eyeOffset = 5;
      if (dx === 1) {
        ctx.fillRect(seg.x * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, seg.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(seg.x * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, seg.y * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
      } else if (dx === -1) {
        ctx.fillRect(seg.x * GRID_SIZE + eyeOffset, seg.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(seg.x * GRID_SIZE + eyeOffset, seg.y * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
      } else if (dy === -1) {
        ctx.fillRect(seg.x * GRID_SIZE + eyeOffset, seg.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(seg.x * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, seg.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
      } else {
        ctx.fillRect(seg.x * GRID_SIZE + eyeOffset, seg.y * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
        ctx.fillRect(seg.x * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, seg.y * GRID_SIZE + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
      }
    }
  });
}

function update() {
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
    endGame();
    return;
  }

  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem('snakeHighScore', highScore);
    }
    spawnFood();
  } else {
    snake.pop();
  }
}

function gameStep() {
  update();
  if (gameRunning) {
    draw();
  }
}

function endGame() {
  gameRunning = false;
  if (gameLoop) clearInterval(gameLoop);
  gameOverEl.classList.remove('hidden');
  startBtn.textContent = 'Play Again';
  startBtn.disabled = false;
}

startBtn.addEventListener('click', () => {
  if (gameRunning) return;
  initGame();
  gameRunning = true;
  startBtn.textContent = 'Playing...';
  startBtn.disabled = true;
  gameLoop = setInterval(gameStep, 100);
});

document.addEventListener('keydown', (e) => {
  if (!gameRunning) return;
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      e.preventDefault();
      if (dy !== 1) { dx = 0; dy = -1; }
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      e.preventDefault();
      if (dy !== -1) { dx = 0; dy = 1; }
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      e.preventDefault();
      if (dx !== 1) { dx = -1; dy = 0; }
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      e.preventDefault();
      if (dx !== -1) { dx = 1; dy = 0; }
      break;
  }
});

