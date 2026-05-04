const gameState = {
    board: [],
    score: 0,
    size: 4,
    nextId: 1,
    isOver: false,
    hasWon: false,
    timerInterval: null,
    elapsedSeconds: 0,
    mergeSound: new Audio('../sounds/merge.mp3'),
    winSound: new Audio('../song/winSong.mp3')
};

const TILE_COLORS = {
    2: { bg: "#eee4da", color: "#776e65" },
    4: { bg: "#ede0c8", color: "#776e65" },
    8: { bg: "#f2b179", color: "#f9f6f2" },
    16: { bg: "#f59563", color: "#f9f6f2" },
    32: { bg: "#f67c5f", color: "#f9f6f2" },
    64: { bg: "#f65e3b", color: "#f9f6f2" },
    128: { bg: "#edcf72", color: "#f9f6f2" },
    256: { bg: "#edcc61", color: "#f9f6f2" },
    512: { bg: "#edc850", color: "#f9f6f2" },
    1024: { bg: "#edc53f", color: "#f9f6f2" },
    2048: { bg: "#edc22e", color: "#f9f6f2" }
};

/** @listens window:load */
const initGame = () => {
    const savedName = localStorage.getItem('2048_username') || 'אורח';
    const displayElement = document.querySelector('#display-username');
    if (displayElement) displayElement.textContent = savedName;

    const urlParams = new URLSearchParams(window.location.search);
    gameState.size = parseInt(urlParams.get('size')) || 4;

    gameState.board = new Array(gameState.size * gameState.size).fill(null);
    gameState.score = 0;
    gameState.isOver = false;
    gameState.hasWon = false;
    gameState.elapsedSeconds = 0;

    gameState.mergeSound.load();
    gameState.winSound.load();
    
    startTimer();
    createBoardUI();
    addRandomTile();
    addRandomTile();
    renderBoard();
};

/** @function startTimer */
const startTimer = () => {
    if (gameState.timerInterval) clearInterval(gameState.timerInterval);
    const timerElement = document.querySelector('#timer');
    
    gameState.timerInterval = setInterval(() => {
        if (!gameState.isOver) {
            gameState.elapsedSeconds++;
            const minutes = Math.floor(gameState.elapsedSeconds / 60).toString().padStart(2, '0');
            const seconds = (gameState.elapsedSeconds % 60).toString().padStart(2, '0');
            timerElement.textContent = `${minutes}:${seconds}`;
        }
    }, 1000);
};

/** @function createBoardUI */
const createBoardUI = () => {
    const container = document.querySelector('#game-container');
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;

    for (let r = 0; r < gameState.size; r++) {
        for (let c = 0; c < gameState.size; c++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.style.width = `${cellSize}px`;
            cell.style.height = `${cellSize}px`;
            cell.style.top = `${10 + r * (cellSize + 10)}px`;
            cell.style.left = `${10 + (gameState.size - 1 - c) * (cellSize + 10)}px`;
            container.appendChild(cell);
        }
    }
};

/** @function renderBoard */
const renderBoard = () => {
    const container = document.querySelector('#game-container');
    const scoreDisplay = document.querySelector('#score');
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;

    const existingTiles = container.querySelectorAll('.tile');
    const currentIds = gameState.board.filter(t => t !== null).map(t => t.id);
    
    existingTiles.forEach(tile => {
        if (!currentIds.includes(parseInt(tile.dataset.id))) {
            container.removeChild(tile);
        }
    });

    gameState.board.forEach((tile, index) => {
        if (tile !== null) {
            let tileElement = container.querySelector(`.tile[data-id="${tile.id}"]`);
            
            if (!tileElement) {
                tileElement = document.createElement('div');
                tileElement.classList.add('tile');
                tileElement.dataset.id = tile.id;
                tileElement.style.width = `${cellSize}px`;
                tileElement.style.height = `${cellSize}px`;
                tileElement.style.fontSize = `${cellSize / 2.5}px`;
                container.appendChild(tileElement);
            }

            const r = Math.floor(index / gameState.size);
            const c = index % gameState.size;
            const top = 10 + r * (cellSize + 10);
            const left = 10 + (gameState.size - 1 - c) * (cellSize + 10);
            
            const styles = TILE_COLORS[tile.value] || { bg: "#3c3a32", color: "#f9f6f2" };
            
            tileElement.style.top = `${top}px`;
            tileElement.style.left = `${left}px`;
            tileElement.textContent = tile.value;
            tileElement.style.backgroundColor = styles.bg;
            tileElement.style.color = styles.color;

            if (tile.value === 8 && !gameState.hasWon) {
                handleWin();
            }
        }
    });

    scoreDisplay.textContent = gameState.score;
};

/** @function handleWin */
const handleWin = () => {
    gameState.hasWon = true;
    gameState.winSound.play().catch(() => {});
    showGameModal("כל הכבוד! ניצחת!");
};

/** @function showGameModal */
const showGameModal = (message) => {
    const modal = document.createElement('div');
    modal.classList.add('game-modal');
    
    const content = document.createElement('div');
    content.classList.add('modal-content');
    
    const text = document.createElement('p');
    text.textContent = message;
    
    const btn = document.createElement('button');
    btn.textContent = "חזרה לתפריט";
    btn.addEventListener('click', () => {
        window.location.href = '../index.html';
    });
    
    content.appendChild(text);
    content.appendChild(btn);
    modal.appendChild(content);
    document.body.appendChild(modal);
};

/** @function addRandomTile */
const addRandomTile = () => {
    const emptyIndices = gameState.board
        .map((val, idx) => val === null ? idx : null)
        .filter(val => val !== null);

    if (emptyIndices.length > 0) {
        const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        gameState.board[randomIndex] = {
            id: gameState.nextId++,
            value: Math.random() < 0.9 ? 2 : 4
        };
    }
};

/** @function slide */
const slide = (row) => {
    let filteredRow = row.filter(tile => tile !== null);
    let mergedInThisSlide = false;

    for (let i = 0; i < filteredRow.length - 1; i++) {
        if (filteredRow[i].value === filteredRow[i + 1].value) {
            filteredRow[i].value *= 2;
            gameState.score += filteredRow[i].value;
            filteredRow.splice(i + 1, 1);
            mergedInThisSlide = true;
        }
    }
    while (filteredRow.length < gameState.size) filteredRow.push(null);
    return { newRow: filteredRow, merged: mergedInThisSlide };
};

/** @function move */
const move = (direction) => {
    if (gameState.isOver) return;
    let hasChanged = false;
    let anyMergeOccurred = false;
    const size = gameState.size;

    for (let i = 0; i < size; i++) {
        let row = [];
        for (let j = 0; j < size; j++) {
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            row.push(gameState.board[index]);
        }

        if (direction === 'left' || direction === 'down') row.reverse();
        const result = slide(row);
        if (result.merged) anyMergeOccurred = true;
        let newRow = result.newRow;
        if (direction === 'left' || direction === 'down') newRow.reverse();

        for (let j = 0; j < size; j++) {
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            if (gameState.board[index] !== newRow[j]) hasChanged = true;
            gameState.board[index] = newRow[j];
        }
    }

    if (hasChanged) {
        if (anyMergeOccurred) {
            gameState.mergeSound.currentTime = 0;
            gameState.mergeSound.play().catch(() => {});
        }
        addRandomTile();
        renderBoard();
        if (checkGameOver()) {
            gameState.isOver = true;
            clearInterval(gameState.timerInterval);
            saveFinalScore();
            setTimeout(() => {
                showGameModal(`המשחק נגמר! ניקוד: ${gameState.score}`);
            }, 300);
        }
    }
};

/** @function checkGameOver */
const checkGameOver = () => {
    if (gameState.board.includes(null)) return false;
    const size = gameState.size;
    for (let i = 0; i < gameState.board.length; i++) {
        const row = Math.floor(i / size);
        const col = i % size;
        const current = gameState.board[i].value;
        const neighbors = [];
        if (col < size - 1) neighbors.push(gameState.board[i + 1]);
        if (row < size - 1) neighbors.push(gameState.board[i + size]);
        if (neighbors.some(n => n && n.value === current)) return false;
    }
    return true;
};

/** @function saveFinalScore */
const saveFinalScore = () => {
    const currentName = localStorage.getItem('2048_username') || 'אורח';
    const records = JSON.parse(localStorage.getItem('2048_records')) || [];
    const timeStr = document.querySelector('#timer').textContent;
    const newRecord = {
        name: currentName,
        score: gameState.score,
        time: timeStr,
        date: new Date().toLocaleDateString()
    };
    records.push(newRecord);
    records.sort((a, b) => b.score - a.score);
    localStorage.setItem('2048_records', JSON.stringify(records.slice(0, 10)));
};

window.addEventListener('keydown', (e) => {
    if (e.key.includes('Arrow')) {
        e.preventDefault();
        move(e.key.replace('Arrow', '').toLowerCase());
    }
});

initGame();