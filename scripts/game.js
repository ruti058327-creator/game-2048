const gameState = { // אובייקט המצב המרכזי ששומר את כל נתוני המשחק בזיכרון הריצה
    board: [], // מערך המייצג את מצב הלוח (אריחים או null)
    score: 0, // משתנה שצובר את הניקוד
    size: 4, // גודל הלוח שנקבע לפי בחירת המשתמשת
    nextId: 1, // מזהה ייחודי לכל אריח כדי שה-CSS יוכל להזיז אותו בצורה חלקה
    isOver: false, // דגל שמסמן אם המשחק הסתיים
    timerInterval: null, // משתנה שיחזיק את ה-Interval של הטיימר כדי שנוכל לעצור אותו
    elapsedSeconds: 0, // סופר כמה שניות עברו מתחילת המשחק
    mergeSound: new Audio('../assets/sounds/merge.mp3') // אובייקט שמע להשמעת צליל במיזוג
};

const TILE_COLORS = { // מפת צבעים הקובעת את מראה האריח לפי המספר שבו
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

const initGame = () => { // פונקציית האתחול - רצה ברגע שהסקריפט נטען
    const savedName = localStorage.getItem('2048_username') || 'אורח'; // שליפת שם השחקנית מהזיכרון
    const displayElement = document.querySelector('#display-username'); // מציאת אלמנט השם ב-HTML
    if (displayElement) displayElement.textContent = savedName; // הצגת השם על המסך

    const urlParams = new URLSearchParams(window.location.search); // קריאת נתוני ה-URL
    gameState.size = parseInt(urlParams.get('size')) || 4; // קביעת גודל הלוח לפי הבחירה

    gameState.board = new Array(gameState.size * gameState.size).fill(null); // יצירת לוח ריק בזיכרון
    gameState.score = 0; // איפוס ניקוד
    gameState.isOver = false; // הגדרת מצב פעיל
    gameState.elapsedSeconds = 0; // איפוס שעון השניות

    gameState.mergeSound.load(); // טעינה מוקדמת של הצליל
    
    startTimer(); // הפעלת שעון הזמן
    createBoardUI(); // בניית הרשת הכהה בלוח
    addRandomTile(); // הוספת אריח ראשון
    addRandomTile(); // הוספת אריח שני
    renderBoard(); // ציור האריחים על המסך
};

const startTimer = () => { // פונקציה שמנהלת את ריצת הזמן
    if (gameState.timerInterval) clearInterval(gameState.timerInterval); // ניקוי טיימר קודם אם קיים
    const timerElement = document.querySelector('#timer'); // מציאת אלמנט הטיימר ב-HTML
    
    gameState.timerInterval = setInterval(() => { // יצירת לולאה שרצה בכל שנייה בדיוק
        if (!gameState.isOver) { // רק אם המשחק לא נגמר
            gameState.elapsedSeconds++; // הוספת שנייה אחת לספירה
            const minutes = Math.floor(gameState.elapsedSeconds / 60).toString().padStart(2, '0'); // חישוב דקות
            const seconds = (gameState.elapsedSeconds % 60).toString().padStart(2, '0'); // חישוב שניות
            timerElement.textContent = `${minutes}:${seconds}`; // עדכון התצוגה בפורמט 00:00
        }
    }, 1000); // 1000 מילי-שניות שוות לשנייה אחת
};

const createBoardUI = () => { // יוצרת את משבצות הרקע הסטטיות
    const container = document.querySelector('#game-container'); // מציאת הלוח ב-HTML
    container.innerHTML = ''; // ניקוי תוכן קודם למניעת כפילויות
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size; // חישוב גודל משבצת

    for (let r = 0; r < gameState.size; r++) { // לולאת שורות
        for (let c = 0; c < gameState.size; c++) { // לולאת עמודות
            const cell = document.createElement('div'); // יצירת אלמנט DIV
            cell.className = 'grid-cell'; // הצמדת עיצוב
            cell.style.width = `${cellSize}px`;
            cell.style.height = `${cellSize}px`;
            cell.style.top = `${10 + r * (cellSize + 10)}px`; // מיקום אנכי
            cell.style.left = `${10 + (gameState.size - 1 - c) * (cellSize + 10)}px`; // מיקום אופקי (RTL)
            container.appendChild(cell); // הוספה ללוח
        }
    }
};

const renderBoard = () => { // מעדכנת את התצוגה הוויזואלית של האריחים הזזים
    const container = document.querySelector('#game-container');
    const scoreDisplay = document.querySelector('#score');
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;

    const existingTiles = container.querySelectorAll('.tile'); // אריחים שכרגע על המסך
    const currentIds = gameState.board.filter(t => t !== null).map(t => t.id); // מזהים שצריכים להישאר
    
    existingTiles.forEach(tile => { // הסרת אריחים שכבר לא במערך הזיכרון
        if (!currentIds.includes(parseInt(tile.dataset.id))) tile.remove();
    });

    gameState.board.forEach((tile, index) => { // מעבר על המערך בזיכרון וציורו
        if (tile !== null) {
            let tileElement = container.querySelector(`.tile[data-id="${tile.id}"]`);
            
            if (!tileElement) { // אם האריח חדש
                tileElement = document.createElement('div');
                tileElement.className = 'tile';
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
            
            tileElement.style.top = `${top}px`; // עדכון מיקום (ה-CSS יבצע אנימציה)
            tileElement.style.left = `${left}px`;
            tileElement.textContent = tile.value; // הצגת המספר
            tileElement.style.backgroundColor = styles.bg; // צבע רקע
            tileElement.style.color = styles.color; // צבע טקסט
        }
    });

    scoreDisplay.textContent = gameState.score; // עדכון הניקוד בראש הדף
};

const addRandomTile = () => { // הוספת אריח 2 או 4 במיקום פנוי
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

const slide = (row) => { // לוגיקת המיזוג של שורה בודדת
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

const move = (direction) => { // הפונקציה שמגיבה לחיצי המקלדת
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
        if (anyMergeOccurred) { // אם היה מיזוג - השמעת צליל
            gameState.mergeSound.currentTime = 0;
            gameState.mergeSound.play().catch(() => {});
        }
        addRandomTile(); // הוספת אריח חדש אחרי תנועה
        renderBoard(); // עדכון ויזואלי
        if (checkGameOver()) { // בדיקת סיום משחק
            gameState.isOver = true;
            clearInterval(gameState.timerInterval); // עצירת השעון
            saveFinalScore(); // שמירת התוצאה והזמן
            setTimeout(() => {
                alert(`המשחק נגמר! ניקוד: ${gameState.score}, זמן: ${document.querySelector('#timer').textContent}`);
                window.location.href = '../index.html';
            }, 300);
        }
    }
};

const checkGameOver = () => { // בדיקה האם נגמרו המהלכים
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

const saveFinalScore = () => { // שמירת הניקוד והזמן בזיכרון המקומי
    const currentName = localStorage.getItem('2048_username') || 'אורח';
    const records = JSON.parse(localStorage.getItem('2048_records')) || [];
    const timeStr = document.querySelector('#timer').textContent; // שליפת הזמן הסופי מהמסך
    
    const newRecord = {
        name: currentName,
        score: gameState.score,
        time: timeStr, // הוספת עמודת הזמן לאובייקט השיא
        date: new Date().toLocaleDateString()
    };
    
    records.push(newRecord); // הוספה לרשימה
    records.sort((a, b) => b.score - a.score); // מיון לפי ניקוד גבוה
    localStorage.setItem('2048_records', JSON.stringify(records.slice(0, 10))); // שמירת 10 הטובים
};

document.addEventListener('keydown', (e) => { // האזנה למקלדת
    if (e.key.includes('Arrow')) {
        e.preventDefault();
        move(e.key.replace('Arrow', '').toLowerCase());
    }
});

initGame(); // הפעלה ראשונית של המשחק