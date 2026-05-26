/**
 * 2048游戏 - 离线版
 * 完全自包含，支持离线部署和无网络环境运行
 */

// DOM元素
const gridElement = document.querySelector('.game-grid');
const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('best-score');
const newGameButton = document.getElementById('new-game');
const undoButton = document.getElementById('undo');
const gameOverModal = document.getElementById('game-over-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart-btn');

// 游戏常量
const GRID_SIZE = 4;
const WINNING_VALUE = 2048;

// 游戏状态
let grid = [];
let score = 0;
let bestScore = 0;
let history = [];
let isGameOver = false;
let hasWon = false;

// 初始化游戏
function initGame() {
    // 加载最高分
    loadBestScore();
    
    // 初始化游戏板
    resetGame();
    
    // 设置事件监听
    setupEventListeners();
}

// 重置游戏
function resetGame() {
    // 初始化空游戏板
    grid = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(0));
    
    // 重置分数
    score = 0;
    updateScore();
    
    // 重置游戏状态
    isGameOver = false;
    hasWon = false;
    history = [];
    
    // 隐藏游戏结束模态框
    gameOverModal.style.display = 'none';
    
    // 禁用撤销按钮
    undoButton.disabled = true;
    
    // 生成初始两个方块
    generateRandomTile();
    generateRandomTile();
    
    // 渲染游戏板
    renderGrid();
}

// 保存游戏状态到历史记录
function saveHistory() {
    // 创建游戏状态的深拷贝
    const gridCopy = grid.map(row => [...row]);
    const scoreCopy = score;
    
    // 保存到历史记录
    history.push({ grid: gridCopy, score: scoreCopy });
    
    // 启用撤销按钮
    undoButton.disabled = false;
}

// 撤销上一步
function undoMove() {
    if (history.length === 0 || isGameOver) return;
    
    // 恢复上一个游戏状态
    const previousState = history.pop();
    grid = previousState.grid;
    score = previousState.score;
    
    // 更新分数
    updateScore();
    
    // 检查是否还有历史记录
    undoButton.disabled = history.length === 0;
    
    // 渲染游戏板
    renderGrid();
}

// 生成随机方块
function generateRandomTile() {
    // 找到所有空位置
    const emptyCells = [];
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (grid[row][col] === 0) {
                emptyCells.push({ row, col });
            }
        }
    }
    
    // 如果没有空位置，游戏结束
    if (emptyCells.length === 0) {
        checkGameOver();
        return;
    }
    
    // 随机选择一个空位置
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    
    // 90%概率生成2，10%概率生成4
    const value = Math.random() < 0.9 ? 2 : 4;
    
    // 在选中的位置生成方块
    grid[randomCell.row][randomCell.col] = value;
}

// 移动方块（上）
function moveUp() {
    let moved = false;
    
    for (let col = 0; col < GRID_SIZE; col++) {
        // 从第二行开始向上移动方块
        for (let row = 1; row < GRID_SIZE; row++) {
            if (grid[row][col] !== 0) {
                let currentRow = row;
                
                // 找到可以移动到的最高位置
                while (currentRow > 0 && grid[currentRow - 1][col] === 0) {
                    // 移动方块
                    grid[currentRow - 1][col] = grid[currentRow][col];
                    grid[currentRow][col] = 0;
                    currentRow--;
                    moved = true;
                }
                
                // 检查是否可以合并
                if (currentRow > 0 && grid[currentRow - 1][col] === grid[currentRow][col]) {
                    // 合并方块
                    grid[currentRow - 1][col] *= 2;
                    grid[currentRow][col] = 0;
                    score += grid[currentRow - 1][col];
                    moved = true;
                    
                    // 检查是否获胜
                    if (grid[currentRow - 1][col] === WINNING_VALUE && !hasWon) {
                        gameWon();
                    }
                }
            }
        }
    }
    
    return moved;
}

// 移动方块（下）
function moveDown() {
    let moved = false;
    
    for (let col = 0; col < GRID_SIZE; col++) {
        // 从倒数第二行开始向下移动方块
        for (let row = GRID_SIZE - 2; row >= 0; row--) {
            if (grid[row][col] !== 0) {
                let currentRow = row;
                
                // 找到可以移动到的最低位置
                while (currentRow < GRID_SIZE - 1 && grid[currentRow + 1][col] === 0) {
                    // 移动方块
                    grid[currentRow + 1][col] = grid[currentRow][col];
                    grid[currentRow][col] = 0;
                    currentRow++;
                    moved = true;
                }
                
                // 检查是否可以合并
                if (currentRow < GRID_SIZE - 1 && grid[currentRow + 1][col] === grid[currentRow][col]) {
                    // 合并方块
                    grid[currentRow + 1][col] *= 2;
                    grid[currentRow][col] = 0;
                    score += grid[currentRow + 1][col];
                    moved = true;
                    
                    // 检查是否获胜
                    if (grid[currentRow + 1][col] === WINNING_VALUE && !hasWon) {
                        gameWon();
                    }
                }
            }
        }
    }
    
    return moved;
}

// 移动方块（左）
function moveLeft() {
    let moved = false;
    
    for (let row = 0; row < GRID_SIZE; row++) {
        // 从第二列开始向左移动方块
        for (let col = 1; col < GRID_SIZE; col++) {
            if (grid[row][col] !== 0) {
                let currentCol = col;
                
                // 找到可以移动到的最左位置
                while (currentCol > 0 && grid[row][currentCol - 1] === 0) {
                    // 移动方块
                    grid[row][currentCol - 1] = grid[row][currentCol];
                    grid[row][currentCol] = 0;
                    currentCol--;
                    moved = true;
                }
                
                // 检查是否可以合并
                if (currentCol > 0 && grid[row][currentCol - 1] === grid[row][currentCol]) {
                    // 合并方块
                    grid[row][currentCol - 1] *= 2;
                    grid[row][currentCol] = 0;
                    score += grid[row][currentCol - 1];
                    moved = true;
                    
                    // 检查是否获胜
                    if (grid[row][currentCol - 1] === WINNING_VALUE && !hasWon) {
                        gameWon();
                    }
                }
            }
        }
    }
    
    return moved;
}

// 移动方块（右）
function moveRight() {
    let moved = false;
    
    for (let row = 0; row < GRID_SIZE; row++) {
        // 从倒数第二列开始向右移动方块
        for (let col = GRID_SIZE - 2; col >= 0; col--) {
            if (grid[row][col] !== 0) {
                let currentCol = col;
                
                // 找到可以移动到的最右位置
                while (currentCol < GRID_SIZE - 1 && grid[row][currentCol + 1] === 0) {
                    // 移动方块
                    grid[row][currentCol + 1] = grid[row][currentCol];
                    grid[row][currentCol] = 0;
                    currentCol++;
                    moved = true;
                }
                
                // 检查是否可以合并
                if (currentCol < GRID_SIZE - 1 && grid[row][currentCol + 1] === grid[row][currentCol]) {
                    // 合并方块
                    grid[row][currentCol + 1] *= 2;
                    grid[row][currentCol] = 0;
                    score += grid[row][currentCol + 1];
                    moved = true;
                    
                    // 检查是否获胜
                    if (grid[row][currentCol + 1] === WINNING_VALUE && !hasWon) {
                        gameWon();
                    }
                }
            }
        }
    }
    
    return moved;
}

// 执行移动
function performMove(direction) {
    if (isGameOver) return;
    
    // 保存当前状态到历史记录
    saveHistory();
    
    // 执行相应方向的移动
    let moved = false;
    switch (direction) {
        case 'up':
            moved = moveUp();
            break;
        case 'down':
            moved = moveDown();
            break;
        case 'left':
            moved = moveLeft();
            break;
        case 'right':
            moved = moveRight();
            break;
    }
    
    // 如果有移动，生成新方块并更新UI
    if (moved) {
        generateRandomTile();
        updateScore();
        renderGrid();
        
        // 检查游戏是否结束
        checkGameOver();
    } else {
        // 如果没有移动，删除刚保存的历史记录
        history.pop();
        undoButton.disabled = history.length === 0;
    }
}

// 更新分数显示
function updateScore() {
    scoreElement.textContent = score;
    
    // 如果当前分数超过最高分，更新最高分
    if (score > bestScore) {
        bestScore = score;
        bestScoreElement.textContent = bestScore;
        saveBestScore();
    }
}

// 检查游戏是否结束
function checkGameOver() {
    // 检查是否有空格子
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (grid[row][col] === 0) {
                return; // 还有空格子，游戏继续
            }
        }
    }
    
    // 检查是否还有可合并的方块
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const currentValue = grid[row][col];
            
            // 检查右边方块
            if (col < GRID_SIZE - 1 && grid[row][col + 1] === currentValue) {
                return; // 还有可合并的方块，游戏继续
            }
            
            // 检查下方方块
            if (row < GRID_SIZE - 1 && grid[row + 1][col] === currentValue) {
                return; // 还有可合并的方块，游戏继续
            }
        }
    }
    
    // 游戏结束
    isGameOver = true;
    showGameOverModal();
}

// 游戏获胜
function gameWon() {
    hasWon = true;
    modalTitle.textContent = '恭喜获胜！';
    modalMessage.textContent = '你成功合成了2048方块！';
    finalScoreElement.textContent = score;
    gameOverModal.style.display = 'flex';
}

// 显示游戏结束模态框
function showGameOverModal() {
    modalTitle.textContent = '游戏结束';
    modalMessage.textContent = '没有可移动的方块了！';
    finalScoreElement.textContent = score;
    gameOverModal.style.display = 'flex';
}

// 渲染游戏板
function renderGrid() {
    // 清空游戏板
    gridElement.innerHTML = '';
    
    // 渲染每个格子
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            
            // 如果格子有值，添加对应的样式和文本
            if (grid[row][col] !== 0) {
                cell.classList.add(`tile-${grid[row][col]}`);
                cell.textContent = grid[row][col];
            }
            
            gridElement.appendChild(cell);
        }
    }
}

// 保存最高分到本地存储
function saveBestScore() {
    try {
        localStorage.setItem('2048-best-score', bestScore.toString());
    } catch (e) {
        // 忽略存储错误
    }
}

// 从本地存储加载最高分
function loadBestScore() {
    try {
        const savedScore = localStorage.getItem('2048-best-score');
        if (savedScore !== null) {
            bestScore = parseInt(savedScore, 10);
            bestScoreElement.textContent = bestScore;
        }
    } catch (e) {
        // 忽略加载错误
    }
}

// 设置事件监听
function setupEventListeners() {
    // 新游戏按钮
    newGameButton.addEventListener('click', resetGame);
    
    // 撤销按钮
    undoButton.addEventListener('click', undoMove);
    
    // 重新开始按钮（模态框中）
    restartButton.addEventListener('click', resetGame);
    
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (isGameOver) return;
        
        // 阻止方向键滚动页面
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }
        
        // 处理方向键
        switch (e.key) {
            case 'ArrowUp':
                performMove('up');
                break;
            case 'ArrowDown':
                performMove('down');
                break;
            case 'ArrowLeft':
                performMove('left');
                break;
            case 'ArrowRight':
                performMove('right');
                break;
            case 'r':
            case 'R':
                resetGame();
                break;
        }
    });
    
    // 触摸滑动控制（移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });
    
    document.addEventListener('touchend', (e) => {
        if (isGameOver) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // 判断滑动方向（优先处理水平或垂直方向的滑动）
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平滑动
            if (Math.abs(deltaX) > 20) { // 最小滑动距离
                if (deltaX > 0) {
                    performMove('right');
                } else {
                    performMove('left');
                }
            }
        } else {
            // 垂直滑动
            if (Math.abs(deltaY) > 20) { // 最小滑动距离
                if (deltaY > 0) {
                    performMove('down');
                } else {
                    performMove('up');
                }
            }
        }
    }, { passive: true });
}

// 启动游戏
initGame();