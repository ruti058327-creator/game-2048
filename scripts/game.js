const gameState = { // אובייקט המצב ששומר את כל נתוני המשחק בזיכרון הריצה
    board: [], // מערך שמייצג את תוכן הלוח (אריחים או מקומות פנויים)
    score: 0, // המשתנה שצובר את הניקוד של השחקנית
    size: 4, // גודל הלוח שנקבע לפי בחירת המשתמשת
    nextId: 1, // מזהה ייחודי לכל אריח כדי שהדפדפן יזהה אותו בזמן תנועה
    isOver: false, // דגל שמציין אם המשחק נגמר
    mergeSound: new Audio('../assets/sounds/merge.mp3') // יצירת אובייקט שמע המקשר לקובץ הצליל
};

const TILE_COLORS = { // מפת צבעים הקובעת את מראה האריח לפי המספר שבו
    2: { bg: "#eee4da", color: "#776e65" },
    4: { bg: "#ede0c8", color: "#776e65" },
    // ... שאר הצבעים מוגדרים כאן בצורה דומה
};

const initGame = () => { // פונקציה המאתחלת את המשחק בטעינת הדף
    const savedName = localStorage.getItem('2048_username') || 'אורח'; // שליפת השם מהזיכרון המקומי
    const displayElement = document.querySelector('#display-username'); // מציאת אלמנט השם ב-HTML
    if (displayElement) displayElement.textContent = savedName; // הצגת השם על המסך

    const urlParams = new URLSearchParams(window.location.search); // קריאת נתוני ה-URL
    gameState.size = parseInt(urlParams.get('size')) || 4; // קביעת גודל הלוח לפי הפרמטר שנשלח

    gameState.board = new Array(gameState.size * gameState.size).fill(null); // יצירת לוח ריק בזיכרון
    gameState.score = 0; // איפוס הניקוד
    gameState.isOver = false; // הגדרת מצב פעיל

    gameState.mergeSound.load(); // טעינה מוקדמת של קובץ השמע כדי למנוע השהיה בהפעלה

    createBoardUI(); // יצירת הרשת הכהה ברקע הלוח
    addRandomTile(); // הגרלת האריח הראשון
    addRandomTile(); // הגרלת האריח השני
    renderBoard(); // ציור האריחים הפיזיים על המסך
};

const createBoardUI = () => { // בונה את משבצות הרקע הסטטיות בתוך הלוח
    const container = document.querySelector('#game-container'); // מציאת המכולה של המשחק
    container.innerHTML = ''; // ניקוי תוכן קודם למניעת כפילויות
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size; // חישוב גודל משבצת

    for (let r = 0; r < gameState.size; r++) { // לולאת שורות
        for (let c = 0; c < gameState.size; c++) { // לולאת עמודות
            const cell = document.createElement('div'); // יצירת אלמנט DIV
            cell.className = 'grid-cell'; // הצמדת העיצוב
            cell.style.width = `${cellSize}px`; // קביעת מידות
            cell.style.height = `${cellSize}px`;
            cell.style.top = `${10 + r * (cellSize + 10)}px`; // חישוב מיקום אנכי
            cell.style.left = `${10 + (gameState.size - 1 - c) * (cellSize + 10)}px`; // מיקום אופקי (RTL)
            container.appendChild(cell); // הוספה ללוח
        }
    }
};

const renderBoard = () => { // מעדכנת את התצוגה הוויזואלית של האריחים בכל מהלך
    const container = document.querySelector('#game-container'); // מציאת הלוח
    const scoreDisplay = document.querySelector('#score'); // מציאת תצוגת הניקוד
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size; // חישוב גודל אריח

    const existingTiles = container.querySelectorAll('.tile'); // מציאת האריחים שעל המסך כרגע
    const currentIds = gameState.board.filter(t => t !== null).map(t => t.id); // רשימת המזהים שצריכים להישאר
    
    existingTiles.forEach(tile => { // הסרת אריחים שכבר לא קיימים במערך הזיכרון
        if (!currentIds.includes(parseInt(tile.dataset.id))) tile.remove();
    });

    gameState.board.forEach((tile, index) => { // מעבר על הלוח בזיכרון כדי לצייר מחדש
        if (tile !== null) {
            let tileElement = container.querySelector(`.tile[data-id="${tile.id}"]`); // חיפוש לפי ID
            
            if (!tileElement) { // אם האריח חדש - צור אלמנט חדש
                tileElement = document.createElement('div');
                tileElement.className = 'tile';
                tileElement.dataset.id = tile.id;
                tileElement.style.width = `${cellSize}px`;
                tileElement.style.height = `${cellSize}px`;
                tileElement.style.fontSize = `${cellSize / 2.5}px`;
                container.appendChild(tileElement);
            }

            const r = Math.floor(index / gameState.size); // חישוב מיקום חדש
            const c = index % gameState.size;
            const top = 10 + r * (cellSize + 10);
            const left = 10 + (gameState.size - 1 - c) * (cellSize + 10);
            
            const styles = TILE_COLORS[tile.value] || { bg: "#3c3a32", color: "#f9f6f2" }; // שליפת צבעים
            
            tileElement.style.top = `${top}px`; // עדכון מיקום (ה-CSS יבצע אנימציה)
            tileElement.style.left = `${left}px`;
            tileElement.textContent = tile.value; // עדכון המספר
            tileElement.style.backgroundColor = styles.bg; // עדכון צבע
            tileElement.style.color = styles.color;
        }
    });

    scoreDisplay.textContent = gameState.score; // עדכון הניקוד המוצג בראש המסך
};

const playMergeSound = () => { // פונקציה המפעילה את צליל המיזוג
    gameState.mergeSound.currentTime = 0; // איפוס הזמן להתחלה כדי לאפשר השמעות רצופות
    gameState.mergeSound.play().catch(() => {}); // השמעת הצליל (מטפל במקרה של חסימת סאונד בדפדפן)
};

const slide = (row) => { // לוגיקת המיזוג של שורה בודדת בעת תנועה
    let filteredRow = row.filter(tile => tile !== null); // השארת רק את האריחים (ללא null)
    let mergedInThisSlide = false; // משתנה לבדיקה האם היה מיזוג בשורה זו

    for (let i = 0; i < filteredRow.length - 1; i++) { // מעבר על זוגות סמוכים
        if (filteredRow[i].value === filteredRow[i + 1].value) { // אם המספרים זהים
            filteredRow[i].value *= 2; // הכפלת הערך
            gameState.score += filteredRow[i].value; // הוספה לניקוד
            filteredRow.splice(i + 1, 1); // מחיקת האריח שהתמזג
            mergedInThisSlide = true; // סימון שהיה מיזוג
        }
    }
    while (filteredRow.length < gameState.size) filteredRow.push(null); // מילוי חזרה ברווחים ריקים
    return { newRow: filteredRow, merged: mergedInThisSlide }; // החזרת התוצאה והדגל
};

const move = (direction) => { // הפונקציה המרכזית המניעה את כל הלוח לפי כיוון
    if (gameState.isOver) return; // אם המשחק נגמר - עצור
    let hasChanged = false; // בדיקה האם משהו זז בלוח
    let anyMergeOccurred = false; // בדיקה האם היה לפחות מיזוג אחד בכל הלוח
    const size = gameState.size;

    for (let i = 0; i < size; i++) { // עיבוד כל שורה/עמודה בנפרד
        let row = [];
        for (let j = 0; j < size; j++) { // איסוף הנתונים לפי הכיוון שנבחר
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            row.push(gameState.board[index]);
        }

        if (direction === 'left' || direction === 'down') row.reverse(); // היפוך לצורך חישוב אחיד
        const result = slide(row); // הפעלת המיזוג על השורה
        if (result.merged) anyMergeOccurred = true; // עדכון אם היה מיזוג
        let newRow = result.newRow;
        if (direction === 'left' || direction === 'down') newRow.reverse(); // החזרה למצב רגיל

        for (let j = 0; j < size; j++) { // שמירת התוצאות חזרה בזיכרון
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            if (gameState.board[index] !== newRow[j]) hasChanged = true; // זיהוי תנועה
            gameState.board[index] = newRow[j];
        }
    }

    if (hasChanged) { // אם אכן הייתה תנועה בלוח
        if (anyMergeOccurred) playMergeSound(); // אם היה מיזוג - השמע צליל
        // הגרלת אריח חדש במיקום פנוי
        const emptyIndices = gameState.board.map((v, i) => v === null ? i : null).filter(v => v !== null);
        if (emptyIndices.length > 0) {
            const randomIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
            gameState.board[randomIdx] = { id: gameState.nextId++, value: Math.random() < 0.9 ? 2 : 4 };
        }
        renderBoard(); // עדכון ויזואלי של המסך
    }
};

document.addEventListener('keydown', (e) => { // האזנה ללחיצות מקלדת
    if (e.key.includes('Arrow')) { // אם נלחץ חץ
        e.preventDefault(); // מניעת גלילת הדף
        move(e.key.replace('Arrow', '').toLowerCase()); // הפעלת התנועה
    }
});

initGame(); // אתחול המשחק עם טעינת הסקריפט