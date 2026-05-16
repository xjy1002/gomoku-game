// 五子棋游戏逻辑
const GRID_SIZE = 15; // 棋盘15x15
const CELL_SIZE = 36; // 每个格子大小
const PADDING = 18; // 棋盘边距

// 游戏状态
let board = [];
let currentPlayer = 'black'; // 'black' 或 'white'
let gameOver = false;

// 获取DOM元素
const canvas = document.getElementById('gameBoard');
const ctx = canvas.getContext('2d');
const playerDisplay = document.getElementById('playerDisplay');
const winnerDisplay = document.getElementById('winnerDisplay');
const restartBtn = document.getElementById('restartBtn');

// 初始化游戏
function initGame() {
    // 初始化棋盘数组
    board = [];
    for (let i = 0; i < GRID_SIZE; i++) {
        board[i] = [];
        for (let j = 0; j < GRID_SIZE; j++) {
            board[i][j] = null;
        }
    }

    currentPlayer = 'black';
    gameOver = false;
    playerDisplay.textContent = '黑棋';
    playerDisplay.style.color = '#333';
    winnerDisplay.textContent = '';

    drawBoard();
}

// 绘制棋盘
function drawBoard() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制棋盘背景
    ctx.fillStyle = '#DEB887';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格线
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;

    for (let i = 0; i < GRID_SIZE; i++) {
        // 横线
        ctx.beginPath();
        ctx.moveTo(PADDING, PADDING + i * CELL_SIZE);
        ctx.lineTo(PADDING + (GRID_SIZE - 1) * CELL_SIZE, PADDING + i * CELL_SIZE);
        ctx.stroke();

        // 竖线
        ctx.beginPath();
        ctx.moveTo(PADDING + i * CELL_SIZE, PADDING);
        ctx.lineTo(PADDING + i * CELL_SIZE, PADDING + (GRID_SIZE - 1) * CELL_SIZE);
        ctx.stroke();
    }

    // 绘制天元和星位
    drawStar(7, 7); // 天元
    drawStar(3, 3);
    drawStar(3, 11);
    drawStar(11, 3);
    drawStar(11, 11);

    // 绘制已有的棋子
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            if (board[i][j]) {
                drawPiece(i, j, board[i][j]);
            }
        }
    }
}

// 绘制星位
function drawStar(row, col) {
    ctx.beginPath();
    ctx.arc(PADDING + col * CELL_SIZE, PADDING + row * CELL_SIZE, 4, 0, 2 * Math.PI);
    ctx.fillStyle = '#000';
    ctx.fill();
}

// 绘制棋子
function drawPiece(row, col, color) {
    ctx.beginPath();
    ctx.arc(PADDING + col * CELL_SIZE, PADDING + row * CELL_SIZE, 15, 0, 2 * Math.PI);

    // 添加棋子渐变效果
    const gradient = ctx.createRadialGradient(
        PADDING + col * CELL_SIZE - 5,
        PADDING + row * CELL_SIZE - 5,
        2,
        PADDING + col * CELL_SIZE,
        PADDING + row * CELL_SIZE,
        15
    );

    if (color === 'black') {
        gradient.addColorStop(0, '#636766');
        gradient.addColorStop(1, '#000');
    } else {
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#d1d1d1');
    }

    ctx.fillStyle = gradient;
    ctx.fill();

    // 给棋子添加边框
    ctx.strokeStyle = color === 'black' ? '#000' : '#999';
    ctx.lineWidth = 1;
    ctx.stroke();
}

// 处理点击事件
function handleClick(e) {
    if (gameOver) return;

    // 获取点击位置
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 转换为网格坐标 - 使用四舍五入找到最近的交叉点
    const col = Math.round((x - PADDING) / CELL_SIZE);
    const row = Math.round((y - PADDING) / CELL_SIZE);

    // 检查是否在有效范围内
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
        return;
    }

    // 检查该位置是否已有棋子
    if (board[row][col]) {
        return;
    }

    // 落子
    board[row][col] = currentPlayer;
    drawPiece(row, col, currentPlayer);

    // 检查是否获胜
    if (checkWin(row, col)) {
        gameOver = true;
        const winner = currentPlayer === 'black' ? '黑棋' : '白棋';
        winnerDisplay.textContent = `${winner}获胜！`;
        return;
    }

    // 检查是否平局
    if (checkDraw()) {
        gameOver = true;
        winnerDisplay.textContent = '平局！';
        return;
    }

    // 切换玩家
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    playerDisplay.textContent = currentPlayer === 'black' ? '黑棋' : '白棋';
    playerDisplay.style.color = currentPlayer === 'black' ? '#333' : '#777';
}

// 检查是否获胜
function checkWin(row, col) {
    const directions = [
        [0, 1],   // 横向
        [1, 0],   // 纵向
        [1, 1],   // 右斜
        [1, -1]   // 左斜
    ];

    for (let [dx, dy] of directions) {
        let count = 1;

        // 向正方向计数
        for (let i = 1; i < 5; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (newRow >= 0 && newRow < GRID_SIZE &&
                newCol >= 0 && newCol < GRID_SIZE &&
                board[newRow][newCol] === currentPlayer) {
                count++;
            } else {
                break;
            }
        }

        // 向负方向计数
        for (let i = 1; i < 5; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (newRow >= 0 && newRow < GRID_SIZE &&
                newCol >= 0 && newCol < GRID_SIZE &&
                board[newRow][newCol] === currentPlayer) {
                count++;
            } else {
                break;
            }
        }

        if (count >= 5) {
            return true;
        }
    }

    return false;
}

// 检查是否平局
function checkDraw() {
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            if (!board[i][j]) {
                return false; // 还有空位，不是平局
            }
        }
    }
    return true; // 棋盘已满
}

// 绑定事件
canvas.addEventListener('click', handleClick);
restartBtn.addEventListener('click', initGame);

// 启动游戏
initGame();
