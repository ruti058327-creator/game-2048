const gameState = { // אובייקט מרכזי ששומר את כל המידע על המשחק הנוכחי בזיכרון
    board: [], // מערך שמייצג אילו אריחים נמצאים בכל משבצת בלוח
    score: 0, // משתנה שסופר את הניקוד שהשחקנית צברה
    size: 4, // גודל הלוח (בדרך כלל 4X4 או 5X5)
    nextId: 1, // מספר ייחודי שניתן לכל אריח כדי שה-CSS ידע להזיז אותו
    isOver: false // דגל שמסמן אם המשחק הסתיים ( GameOver )
};

const TILE_COLORS = { // מפת צבעים שקובעת את מראה האריח לפי הערך שלו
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

const initGame = () => { // פונקציה ראשונה שרצה כשדף המשחק נטען
    const savedName = localStorage.getItem('2048_username') || 'אורח'; // שליפת שם השחקנית מהזיכרון
    const displayElement = document.querySelector('#display-username'); // מציאת המקום להצגת השם ב-HTML
    if (displayElement) displayElement.textContent = savedName; // הצגת השם על המסך

    const urlParams = new URLSearchParams(window.location.search); // קריאת הגודל שנבחר מדף הכניסה (URL)
    gameState.size = parseInt(urlParams.get('size')) || 4; // קביעת גודל הלוח

    gameState.board = new Array(gameState.size * gameState.size).fill(null); // יצירת לוח ריק בזיכרון (מערך עם null)
    gameState.score = 0; // איפוס הניקוד לתחילת המשחק
    gameState.isOver = false; // הגדרת המשחק כפעיל

    createBoardUI(); // יצירת משבצות הרקע הכהות ב-HTML
    addRandomTile(); // הוספת המספר האקראי הראשון
    addRandomTile(); // הוספת המספר האקראי השני
    renderBoard(); // ציור האריחים הוויזואליים על המסך
};

const createBoardUI = () => { // פונקציה שבונה את התשתית הפיזית של הלוח
    const container = document.querySelector('#game-container'); // מציאת הלוח ב-HTML
    container.innerHTML = ''; // ניקוי כל תוכן קודם כדי למנוע כפילויות
    // חישוב גודל כל משבצת לפי רוחב הלוח (360), רווחים (10) וכמות המשבצות (size)
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;

    for (let r = 0; r < gameState.size; r++) { // לולאה שעוברת על השורות
        for (let c = 0; c < gameState.size; c++) { // לולאה שעוברת על העמודות
            const cell = document.createElement('div'); // יצירת אלמנט DIV למשבצת רקע
            cell.className = 'grid-cell'; // הצמדת העיצוב מה-CSS
            cell.style.width = `${cellSize}px`; // קביעת הרוחב המחושב
            cell.style.height = `${cellSize}px`; // קביעת הגובה המחושב
            cell.style.top = `${10 + r * (cellSize + 10)}px`; // מיקום אנכי מדויק
            cell.style.left = `${10 + (gameState.size - 1 - c) * (cellSize + 10)}px`; // מיקום אופקי מדויק (מותאם לעברית)
            container.appendChild(cell); // הוספת המשבצת לתוך הלוח ב-HTML
        }
    }
};

const getTileStyles = (value) => { // פונקציה שבוחרת צבע לאריח לפי המספר שלו
    if (TILE_COLORS[value]) return TILE_COLORS[value]; // אם המספר קיים במפה, נחזיר את הצבע שלו
    const exponent = Math.log2(value); // חישוב חזקה למספרים נדירים וגבוהים מאוד
    const hue = (exponent * 25) % 360; // יצירת צבע משתנה למספרים גבוהים מעל 2048
    return { bg: `hsl(${hue}, 60%, 45%)`, color: "#f9f6f2" }; // החזרת אובייקט הצבעים
};

const addRandomTile = () => { // הוספת אריח חדש במיקום פנוי אקראי
    const emptyIndices = gameState.board
        .map((val, idx) => val === null ? idx : null) // מיפוי כל המקומות הריקים בלוח
        .filter(val => val !== null); // סינון רק האינדקסים שבאמת פנויים

    if (emptyIndices.length > 0) { // אם נשאר מקום פנוי בלוח
        const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)]; // בחירת מיקום אקראי
        gameState.board[randomIndex] = { // יצירת אובייקט אריח חדש במיקום שנבחר
            id: gameState.nextId++, // נתינת מזהה ייחודי (נשמר לאורך כל תנועתו)
            value: Math.random() < 0.9 ? 2 : 4 // הגרלה אם זה יהיה 2 (ב-90% מהמקרים) או 4
        };
    }
};

const renderBoard = () => { // הפונקציה המרכזית שמעדכנת את המסך בכל פעם שמשהו זז
    const container = document.querySelector('#game-container'); // מציאת הלוח
    const scoreDisplay = document.querySelector('#score'); // מציאת תצוגת הניקוד
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size; // גודל אחיד לאריח

    const existingTiles = container.querySelectorAll('.tile'); // מציאת האריחים שמוצגים כרגע על המסך
    const currentIds = gameState.board.filter(t => t !== null).map(t => t.id); // רשימת ה-ID שצריכים להישאר
    
    existingTiles.forEach(tile => { // הסרת אריחים שכבר לא קיימים בזיכרון (למשל אחרי מיזוג)
        if (!currentIds.includes(parseInt(tile.dataset.id))) tile.remove();
    });

    gameState.board.forEach((tile, index) => { // מעבר על לוח הזיכרון כדי לעדכן מיקומים וצבעים
        if (tile !== null) { // אם יש אריח במיקום הזה
            let tileElement = container.querySelector(`.tile[data-id="${tile.id}"]`); // חיפוש לפי ID
            
            if (!tileElement) { // אם האריח חדש ועדיין לא מוצג על המסך
                tileElement = document.createElement('div'); // יצירת אלמנט חדש
                tileElement.className = 'tile'; // עיצוב כמתאים לאריח
                tileElement.dataset.id = tile.id; // שמירת המזהה לצורך זיהוי בעדכון הבא
                tileElement.style.width = `${cellSize}px`;
                tileElement.style.height = `${cellSize}px`;
                tileElement.style.fontSize = `${cellSize / 2.5}px`; // התאמת גודל המספר לגודל האריח
                container.appendChild(tileElement); // הוספה ללוח
            }

            const r = Math.floor(index / gameState.size); // חישוב השורה
            const c = index % gameState.size; // חישוב העמודה
            const top = 10 + r * (cellSize + 10); // מיקום אנכי בפיקסלים
            const left = 10 + (gameState.size - 1 - c) * (cellSize + 10); // מיקום אופקי בפיקסלים
            
            const styles = getTileStyles(tile.value); // בחירת צבע מתאים למספר
            
            requestAnimationFrame(() => { // ביצוע השינוי בצורה חלקה בתיאום עם רענון המסך
                tileElement.style.top = `${top}px`; // עדכון מיקום ה-Top (ה-CSS יחליק אותו)
                tileElement.style.left = `${left}px`; // עדכון מיקום ה-Left
                tileElement.textContent = tile.value; // כתיבת המספר בתוך האריח
                tileElement.style.backgroundColor = styles.bg; // עדכון צבע הרקע
                tileElement.style.color = styles.color; // עדכון צבע הטקסט
            });
        }
    });

    scoreDisplay.textContent = gameState.score; // עדכון הניקוד שמוצג בראש הדף
};

const checkGameOver = () => { // פונקציה שבודקת האם נגמרו המהלכים האפשריים
    if (gameState.board.includes(null)) return false; // אם יש לפחות תא ריק אחד - המשחק לא נגמר
    const size = gameState.size;
    for (let i = 0; i < gameState.board.length; i++) { // בדיקת כל אריח והשכנים שלו
        const row = Math.floor(i / size);
        const col = i % size;
        const current = gameState.board[i].value;
        const neighbors = [];
        if (col < size - 1) neighbors.push(gameState.board[i + 1]); // שכן מימין
        if (row < size - 1) neighbors.push(gameState.board[i + size]); // שכן מלמטה
        if (neighbors.some(n => n && n.value === current)) return false; // אם יש שכן זהה - ניתן למזג
    }
    return true; // אין משבצות ריקות ואין מיזוגים אפשריים - הפסד
};

const saveFinalScore = () => { // שמירת התוצאה בזיכרון המקומי בסוף המשחק
    const currentName = localStorage.getItem('2048_username') || 'אורח'; // שם השחקנית
    const records = JSON.parse(localStorage.getItem('2048_records')) || []; // טעינת רשימת השיאים הקיימת
    const newRecord = { name: currentName, score: gameState.score, date: new Date().toLocaleDateString() }; // יצירת אובייקט שיא
    records.push(newRecord); // הוספת השיא החדש לרשימה
    records.sort((a, b) => b.score - a.score); // מיון מהניקוד הגבוה לנמוך
    localStorage.setItem('2048_records', JSON.stringify(records.slice(0, 10))); // שמירת 10 הטובים ביותר כטקסט
};

const slide = (row) => { // לוגיקת המיזוג של שורה בודדת בעת תנועה
    let filteredRow = row.filter(tile => tile !== null); // הוצאת כל ה-null (הרווחים הריקים)
    for (let i = 0; i < filteredRow.length - 1; i++) { // מעבר על אריחים סמוכים
        if (filteredRow[i].value === filteredRow[i + 1].value) { // אם המספרים זהים
            filteredRow[i].value *= 2; // הכפלת המספר הראשון
            gameState.score += filteredRow[i].value; // הוספת הערך לניקוד הכללי
            filteredRow.splice(i + 1, 1); // מחיקת האריח השני שהתמזג
        }
    }
    while (filteredRow.length < gameState.size) filteredRow.push(null); // מילוי חזרה ב-null עד לגודל השורה
    return filteredRow; // החזרת השורה המעובדת
};

const move = (direction) => { // הפונקציה המרכזית שמזיזה את הלוח לפי מקשי החיצים
    if (gameState.isOver) return false; // אם המשחק נגמר, לא מבצעים תנועה
    let hasChanged = false; // דגל לבדיקה אם משהו בכלל זז בלוח
    const size = gameState.size;
    for (let i = 0; i < size; i++) { // לולאה לשורות/עמודות
        let row = [];
        for (let j = 0; j < size; j++) { // איסוף האריחים מהמערך לפי כיוון הלחיצה
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            row.push(gameState.board[index]);
        }
        if (direction === 'left' || direction === 'down') row.reverse(); // היפוך לצורך חישוב אחיד ב-slide
        let newRow = slide(row); // קריאה למיזוג השורה
        if (direction === 'left' || direction === 'down') newRow.reverse(); // החזרה למצב המקורי
        for (let j = 0; j < size; j++) { // עדכון המערך הראשי בזיכרון בתוצאות החדשות
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            if (gameState.board[index] !== newRow[j]) hasChanged = true; // אם היה שינוי במיקום, נסמן שהייתה תנועה
            gameState.board[index] = newRow[j];
        }
    }
    if (hasChanged) { // אם הייתה תנועה בלוח
        addRandomTile(); // הוספת מספר חדש
        renderBoard(); // עדכון ויזואלי של המסך
        if (checkGameOver()) { // בדיקה אם המשחק הסתיים בעקבות המהלך
            gameState.isOver = true; // עדכון מצב המשחק כסגור
            setTimeout(() => { // המתנה קצרה כדי לראות את המהלך האחרון
                saveFinalScore(); // שמירת השיא בזיכרון
                alert(`המשחק נגמר! הניקוד שלך: ${gameState.score}`); // הצגת הודעת סיום
                window.location.href = '../index.html'; // חזרה אוטומטית לדף הבית
            }, 300);
        }
    }
    return hasChanged; // החזרת תשובה האם הייתה תנועה
};

document.addEventListener('keydown', (event) => { // האזנה ללחיצות על המקלדת
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) { // אם נלחץ אחד מהחיצים
        event.preventDefault(); // מניעת הגלילה של הדף למעלה/למטה
        move(event.key.replace('Arrow', '').toLowerCase()); // הפעלת פונקציית התנועה עם הכיוון הנכון
    }
});

initGame(); // הפעלה ראשונית של המשחק ברגע טעינת הקובץ