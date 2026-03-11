// 游戏配置
const config = {
    gridSize: 25,
    gridHeight: 18,
    cellSize: 18,
    initialSnakeLength: 3,
    initialSpeed: 120,
    speedIncrease: 3
};

// 游戏状态
let gameState = {
    snake: [],
    food: {},
    direction: 'right',
    score: 0,
    speed: config.initialSpeed,
    isRunning: false,
    isPaused: false,
    gameInterval: null
};

// DOM 元素
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

// 初始化游戏板
function initGameBoard() {
    gameBoard.innerHTML = '';
    for (let y = 0; y < config.gridHeight; y++) {
        for (let x = 0; x < config.gridSize; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.x = x;
            cell.dataset.y = y;
            gameBoard.appendChild(cell);
        }
    }
}

// 初始化蛇
function initSnake() {
    const centerX = Math.floor(config.gridSize / 2);
    const centerY = Math.floor(config.gridSize / 2);
    gameState.snake = [];
    
    for (let i = 0; i < config.initialSnakeLength; i++) {
        gameState.snake.push({
            x: centerX - i,
            y: centerY
        });
    }
}

// 生成食物
function generateFood() {
    let foodX, foodY;
    do {
        foodX = Math.floor(Math.random() * config.gridSize);
        foodY = Math.floor(Math.random() * config.gridHeight);
    } while (isSnakeAt(foodX, foodY));
    
    gameState.food = { x: foodX, y: foodY };
}

// 检查蛇是否在指定位置
function isSnakeAt(x, y) {
    return gameState.snake.some(segment => segment.x === x && segment.y === y);
}

// 渲染游戏
function render() {
    // 清空游戏板
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('snake', 'snake-head', 'food');
    });
    
    // 渲染蛇
    gameState.snake.forEach((segment, index) => {
        const cell = document.querySelector(`.cell[data-x="${segment.x}"][data-y="${segment.y}"]`);
        if (cell) {
            if (index === 0) {
                // 蛇头
                cell.classList.add('snake-head');
            } else {
                // 蛇身
                cell.classList.add('snake');
            }
        }
    });
    
    // 渲染食物
    const foodCell = document.querySelector(`.cell[data-x="${gameState.food.x}"][data-y="${gameState.food.y}"]`);
    if (foodCell) {
        foodCell.classList.add('food');
    }
    
    // 更新分数
    scoreElement.textContent = gameState.score;
}

// 移动蛇
function moveSnake() {
    const head = { ...gameState.snake[0] };
    
    // 根据方向移动头部
    switch (gameState.direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 检查是否碰撞边界
    if (head.x < 0 || head.x >= config.gridSize || head.y < 0 || head.y >= config.gridHeight) {
        gameOver();
        return;
    }
    
    // 检查是否碰撞自身
    if (isSnakeAt(head.x, head.y)) {
        gameOver();
        return;
    }
    
    // 检查是否吃到食物
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // 播放吃豆子音效
        const eatSound = document.getElementById('eat-sound');
        if (eatSound) {
            eatSound.currentTime = 0;
            eatSound.play().catch(e => console.log('无法播放音效:', e));
        }
        // 增加分数
        gameState.score += 10;
        // 增加速度
        gameState.speed = Math.max(60, gameState.speed - config.speedIncrease);
        // 生成新食物
        generateFood();
        // 重新设置游戏间隔
        if (gameState.gameInterval) {
            clearInterval(gameState.gameInterval);
            gameState.gameInterval = setInterval(gameLoop, gameState.speed);
        }
    } else {
        // 移除尾部
        gameState.snake.pop();
    }
    
    // 添加新头部
    gameState.snake.unshift(head);
}

// 游戏循环
function gameLoop() {
    if (!gameState.isPaused) {
        moveSnake();
        render();
    }
}

// 游戏结束
function gameOver() {
    // 播放游戏结束音效
    const gameOverSound = document.getElementById('game-over-sound');
    if (gameOverSound) {
        gameOverSound.currentTime = 0;
        gameOverSound.play().catch(e => console.log('无法播放音效:', e));
    }
    clearInterval(gameState.gameInterval);
    gameState.isRunning = false;
    gameState.isPaused = false;
    updateButtonStates();
    alert(`Game Over! Your score: ${gameState.score}\n游戏结束！你的分数是：${gameState.score}`);
}

// 开始游戏
function startGame() {
    if (!gameState.isRunning) {
        initSnake();
        generateFood();
        gameState.score = 0;
        gameState.speed = config.initialSpeed;
        gameState.direction = 'right';
        gameState.isRunning = true;
        gameState.isPaused = false;
        updateButtonStates();
        render();
        gameState.gameInterval = setInterval(gameLoop, gameState.speed);
    }
}

// 暂停游戏
function pauseGame() {
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? '继续' : '暂停';
}

// 重置游戏
function resetGame() {
    clearInterval(gameState.gameInterval);
    gameState.isRunning = false;
    gameState.isPaused = false;
    updateButtonStates();
    initSnake();
    generateFood();
    gameState.score = 0;
    gameState.speed = config.initialSpeed;
    gameState.direction = 'right';
    render();
}

// 更新按钮状态
function updateButtonStates() {
    startBtn.disabled = gameState.isRunning;
    pauseBtn.disabled = !gameState.isRunning;
    resetBtn.disabled = !gameState.isRunning;
    pauseBtn.textContent = gameState.isPaused ? '继续' : '暂停';
}

// 处理键盘事件
function handleKeyPress(e) {
    switch (e.key) {
        case 's':
        case 'S':
            // S键开始游戏
            startGame();
            break;
        case 'ArrowUp':
            if (gameState.isRunning && !gameState.isPaused) {
                if (gameState.direction !== 'down') {
                    gameState.direction = 'up';
                }
            }
            break;
        case 'ArrowDown':
            if (gameState.isRunning && !gameState.isPaused) {
                if (gameState.direction !== 'up') {
                    gameState.direction = 'down';
                }
            }
            break;
        case 'ArrowLeft':
            if (gameState.isRunning && !gameState.isPaused) {
                if (gameState.direction !== 'right') {
                    gameState.direction = 'left';
                }
            }
            break;
        case 'ArrowRight':
            if (gameState.isRunning && !gameState.isPaused) {
                if (gameState.direction !== 'left') {
                    gameState.direction = 'right';
                }
            }
            break;
        case ' ': 
            // 空格键暂停/继续游戏
            if (gameState.isRunning) {
                pauseGame();
            }
            break;
    }
}

// 初始化游戏
function init() {
    initGameBoard();
    initSnake();
    generateFood();
    render();
    
    // 事件监听器
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    resetBtn.addEventListener('click', resetGame);
    document.addEventListener('keydown', handleKeyPress);
}

// 启动游戏
init();
