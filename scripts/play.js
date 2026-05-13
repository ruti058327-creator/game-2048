/**
 * @fileoverview ניהול הלוגיקה המרכזית של משחק 2048.
 * הקובץ אחראי על ניהול מצב הלוח, תנועת אריחים, חישוב ניקוד, טיימר ותצוגה.
 */

/**
 * @typedef {Object} Tile
 * @property {number} id - מזהה ייחודי לאריח לצורך ניהול רכיבי ה-DOM.
 * @property {number} value - הערך המספרי של האריח (2, 4, 8...).
 */

/**
 * @namespace gameState
 * @description אובייקט ליטרלי המרכז את כל נתוני המצב של המשחק (State Management).
 */
const gameState = {
    /** @type {Array<Tile|null>} מערך המייצג את הלוח: כל תא מכיל אובייקט אריח או null */
    board: [],
    /** @type {number} הניקוד המצטבר של השחקנית */
    score: 0,
    /** @type {number} גודל הלוח (4x4 או 5x5) שנקבע לפי בחירת המשתמשת */
    size: 4,
    /** @type {number} מונה מזהים ייחודיים כדי להבטיח שלכל אריח ב-DOM יהיה ID שונה */
    // כל פעם שנוצר אריח חדש, הוא מקבל את הערך של nextId ומעלה אותו ב-1 כדי שהאריח הבא יקבל מזהה שונה
    nextId: 1,
    /** @type {boolean} דגל המסמן האם המשחק נגמר (אין יותר מהלכים) */
    isOver: false,
    /** @type {boolean} דגל המסמן האם השחקנית כבר הגיעה ל-2048 בסיבוב הנוכחי */
    hasWon: false,
    /** @type {number|null} מזהה ה-Interval של הטיימר לצורך עצירה שלו בסיום */
    timerInterval: null,
    /** @type {number} סך השניות שעברו מתחילת המשחק */
    elapsedSeconds: 0,
    /** @type {HTMLAudioElement} אובייקט שמע המופעל בעת הגעה ל-2048 */
    winSound: new Audio('../song/winSong.mp3')
};

/**
 * @constant {Object} TILE_COLORS
 * @description מפת צבעים המגדירה את נראות האריחים לפי הערך המספרי שלהם.
 */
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

/**
 * @function initGame
 * @description פונקציית האתחול הראשונית של המשחק. קוראת נתונים, מאפסת ערכים ומפעילה את הלוח.
 * @returns {void}
 */
const initGame = () => {
    // שליפת שם השחקנית מה-LocalStorage שהוגדר בדף הכניסה
    const savedName = localStorage.getItem('2048_username') || 'אורח';
    // הצגת שם השחקנית בתצוגה (אם האלמנט קיים) בעזרת DOM
    const displayElement = document.querySelector('#display-username');
    // אם האלמנט קיים, עדכון הטקסט שלו לשם השחקנית שנשמר ב-LocalStorage או "אורח" אם לא נמצא שם
    if (displayElement) displayElement.textContent = savedName;

    // שליפת גודל הלוח מה-URL בעזרת URLSearchParams (שימוש ב-BOM)
    const urlParams = new URLSearchParams(window.location.search);
    gameState.size = parseInt(urlParams.get('size')) || 4;

    // אתחול מערך הלוח כגודל המכפלה (למשל 16 תאים בלוח 4x4) ומילוי ב-null
    gameState.board = new Array(gameState.size * gameState.size).fill(null);
    gameState.score = 0; // איפוס ניקוד
    gameState.isOver = false; // איפוס מצב הפסד
    gameState.hasWon = false; // איפוס מצב ניצחון
    gameState.elapsedSeconds = 0; // איפוס שעון

    // טעינה מראש של קבצי השמע כדי למנוע השהיה בעת ההשמעה הראשונה
    gameState.winSound.load();
    
    startTimer(); // הפעלת שעון הזמן
    createBoardUI(); // יצירת תשתית הלוח הסטטית ב-DOM
    addRandomTile(); // הוספת האריח האקראי הראשון
    addRandomTile(); // הוספת האריח האקראי השני
    renderBoard(); // ציור ראשוני של האריחים על הלוח
};

/**
 * @function startTimer
 * @description מנהלת את פעולת השעון. מעדכנת את התצוגה בכל שנייה בדיוק.
 * @returns {void}
 */
const startTimer = () => {
    // ניקוי טיימר קודם במידה וקיים (מונע ריצה כפולה של שעונים)
    if (gameState.timerInterval) clearInterval(gameState.timerInterval);
    const timerElement = document.querySelector('#timer');
    
    // שימוש ב-setInterval לביצוע פעולה מחזורית כל 1000 מילי-שניות
    // בכל פעם שהטיימר מתעדכן, בודק אם המשחק לא נגמר, ואז מעלה את מונה השניות ומעדכן את התצוגה
    // הפונצקציה בנויה בצורה כזאת שהלוגיקה בפסים ובסוף כתוב כל כמה זמן לקדםשזה בעצם ה1000 
    gameState.timerInterval = setInterval(() => {
        if (!gameState.isOver) {
            // העלאת מונה השניות שעברו מאז תחילת המשחק
            gameState.elapsedSeconds++;
            // חישוב דקות ושניות ועיצוב המחרוזת בפורמט 00:00 בעזרת padStart
            const minutes = Math.floor(gameState.elapsedSeconds / 60).toString().padStart(2, '0');// כדי להבטיח שתמיד יהיו שתי ספרות ואם לא זה מוסיף 0 לפני המספר
            const seconds = (gameState.elapsedSeconds % 60).toString().padStart(2, '0');
            timerElement.textContent = `${minutes}:${seconds}`;
        }
        // אם המשחק נגמר, עצירת הטיימר כדי לא להמשיך לעדכן את הזמן
        //מקיים את הפוקציה אחת לאלף אלפית שניה שזה שעצם שניה
    }, 1000);
};

/**
 * @function createBoardUI
 * @description יוצרת את משבצות הרקע (grid-cells) ב-DOM. משתמשת בלולאות מקוננות למיקום מדויק.
 * @returns {void}
 */
// יוצר לוח ריק מכניס את המשבצות לתוך הריבוע
const createBoardUI = () => {
    const container = document.querySelector('#game-container');
    // קודם מוחקים את הנתונים
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    
    // חישוב גודל כל משבצת בהתאם לגודל הלוח והמרווחים (padding/gap)
    //360 - 20 (padding כולל) - 10 * (מספר המרווחים בין התאים) חלקי מספר התאים בשורה
    // ;10*2 זה המרווחים משני הצדדים של הלוח, ו-*(gameState.size - 1) זה המרווחים בין התאים עצמם *10הגודל של הרווח 
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;
    for (let r = 0; r < gameState.size; r++) {
        for (let c = 0; c < gameState.size; c++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell'); // הוספת מחלקת CSS בעזרת classList
            cell.style.width = `${cellSize}px`;
            cell.style.height = `${cellSize}px`;
            // חישוב מיקום מוחלט (Absolute Position) לכל משבצת בתוך המכולה
            cell.style.top = `${10 + r * (cellSize + 10)}px`;
            cell.style.left = `${10 + (gameState.size - 1 - c) * (cellSize + 10)}px`;
            container.appendChild(cell);
        }
    }
};

/**
 * @function renderBoard
 * @description מעדכנת את התצוגה הוויזואלית של האריחים הזזים ב-DOM.
 * מסנכרנת בין מערך הזיכרון (gameState.board) לבין אלמנטים על המסך.
 * @returns {void}
 */
// הפונקציה הזו היא הלב של התצוגה, היא אחראית על סנכרון המצב הזיכרון עם מה שהמשתמשת רואה על המסך
const renderBoard = () => {
    const container = document.querySelector('#game-container');
    const scoreDisplay = document.querySelector('#score');
    const cellSize = (360 - (10 * 2) - (10 * (gameState.size - 1))) / gameState.size;

    // זיהוי אריחים שכבר קיימים ב-DOM כדי למנוע יצירה מחדש של הכל (ביצועים)
    const existingTiles = container.querySelectorAll('.tile');
    // יצירת מערך של מזהי האריחים הנוכחיים בלוח מתוך gameState.board לצורך סינכרון עם ה-DOM
    // שימוש ב-filter ו-map (HOF) כדי לקבל רק את המזהים של האריחים הקיימים (לא null) במערך הזיכרון
    const currentIds = gameState.board.filter(t => t !== null).map(t => t.id);
    
    // הסרת אריחים מהמסך שאינם מופיעים יותר במערך הזיכרון (עקב מיזוג או תנועה)
    existingTiles.forEach(tile => {
        // בדיקה אם מזהה האריח ב-DOM לא נמצא במערך המזהים הנוכחי של הלוח, ואם לא - הסרתו מה-DOM
        if (!currentIds.includes(parseInt(tile.dataset.id))) {
            // הסרת האריח מה-DOM במידה והוא כבר לא קיים במערך הזיכרון
            container.removeChild(tile);
        }
    });

    // מעבר על המערך הראשי ויצירה/עדכון של כל אריח
    gameState.board.forEach((tile, index) => {
        // מעבר בלולאה על כל הערכים ע"י הפקודה forEach
        // אם התא לא ריק (כלומר יש אריח), נוודא שיש לו ייצוג ב-DOM ונעדכן את מיקומו וערכיו בהתאם
        if (tile !== null) {
            let tileElement = container.querySelector(`.tile[data-id="${tile.id}"]`);
            
            // יצירת אריח חדש במידה ולא נמצא כזה ב-DOM לפי המזהה הייחודי
            if (!tileElement) {
                tileElement = document.createElement('div');
                tileElement.classList.add('tile');
                tileElement.dataset.id = tile.id; // שימוש ב-dataset לשמירת מזהה האריח לצורך סנכרון עתידי
                tileElement.style.width = `${cellSize}px`;
                tileElement.style.height = `${cellSize}px`;
                tileElement.style.fontSize = `${cellSize / 2.5}px`;
                container.appendChild(tileElement);
            }

            // המרת אינדקס המערך (0-15) למיקום שורה ועמודה בלוח
            // חישוב שורה (r) ועמודה (c) מתוך האינדקס, ואז חישוב מיקום מוחלט (top/left) לכל אריח בהתאם לגודל התאים והמרווחים
            const r = Math.floor(index / gameState.size);
            const c = index % gameState.size;
            const top = 10 + r * (cellSize + 10);
            const left = 10 + (gameState.size - 1 - c) * (cellSize + 10);
            
            // הגדרת עיצוב (צבעים ומיקום) בהתאם לערך האריח מתוך מפת הצבעים
            // שימוש במפת הצבעים TILE_COLORS כדי לקבל את צבע הרקע והטקסט המתאים לכל ערך אריח
            const styles = TILE_COLORS[tile.value] || { bg: "#3c3a32", color: "#f9f6f2" };
            // הגדרת מיקום מוחלט (Absolute Position) לכל אריח בתוך המכולה בהתאם לחישוב השורה והעמודה
            tileElement.style.top = `${top}px`;
            // הגדרת מיקום מוחלט (Absolute Position) לכל אריח בתוך המכולה בהתאם לחישוב השורה והעמודה
            tileElement.style.left = `${left}px`;
            // הגדרת צבע הרקע והטקסט של האריח בהתאם לערך שלו מתוך מפת הצבעים
            tileElement.textContent = tile.value;
            tileElement.style.backgroundColor = styles.bg;
            tileElement.style.color = styles.color;

            // בדיקת תנאי ניצחון: הגעה ל-2048 פעם אחת בסיבוב
            // אם האריח הנוכחי הוא 2048 והמשחק עדיין לא סומן כניצחון, נפעיל את פונקציית הניצחון
            if (tile.value === 2048 && !gameState.hasWon) {
                handleWin();
            }
        }
    });

    scoreDisplay.textContent = gameState.score; // עדכון תצוגת הניקוד
};

/**
 * @function handleWin
 * @description מופעלת ברגע הניצחון (הגעה ל-2048).
 * משמיעה שיר ניצחון, שומרת שיא ומציגה הודעה למשתמשת.
 * @returns {void}
 */
const handleWin = () => {
    gameState.hasWon = true; // סימון שניצחנו כדי לא להפעיל שוב את הלוגיקה במהלך המשך המשחק
    gameState.winSound.play().catch(() => {}); // השמעת קובץ השמע מהתיקייה song
    saveFinalScore(); // שמירה מיידית של השיא בטבלת השיאים
    // הצגת מודאל ניצחון עם אפשרות להמשיך לשחק
    showGameModal("כל הכבוד! הגעת ל-2048!", true);
};

/**
 * @function showGameModal
 * @description יוצרת ומציגה "חלון קופץ" (Modal) מבוסס DOM במקום alert המיושן והאסור.
 * @param {string} message - ההודעה שתוצג למשתמשת.
 * @param {boolean} allowContinue - האם להציג כפתור "המשך לשחק" (במקרה של ניצחון).
 * @returns {void}
 */
// פונקציה זו אחראית על יצירת מודאל דינמי שמציג הודעה למשתמשת עם אפשרות להמשיך לשחק או לחזור לתפריט
const showGameModal = (message, allowContinue = false) => {
    // הסרת מודאל קיים במידה ויש כזה בטעות
    const existingModal = document.querySelector('.game-modal');
    // אם קיים מודאל כזה כבר, הסרתו לפני יצירת חדש כדי למנוע שכפול
    // בעצם שלא יהיה הודעות כפולות אם השחקנית לוחצת על כפתור המשך כמה פעמים או אם יש באגים שגורמים להופעת מודאלים נוספים
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.classList.add('game-modal'); // עיצוב רקע כהה ושקוף
    //עיצוב המודעה
    const content = document.createElement('div');
    content.classList.add('modal-content'); // עיצוב הכרטיס הלבן המרכזי
    // יצירת אלמנט פסקה להצגת ההודעה למשתמשת
    const text = document.createElement('p');
    text.textContent = message;
    content.appendChild(text);

    // יצירת כפתור המשך במידה והשחקנית ניצחה אך רוצה להמשיך לשבור שיאים
    if (allowContinue) {
        const continueBtn = document.createElement('button');
        continueBtn.textContent = "המשך לשחק";
        continueBtn.classList.add('modal-btn');
        continueBtn.addEventListener('click', () => {
            modal.remove(); // סגירת המודאל וחזרה למשחק
        });
        content.appendChild(continueBtn);
    }
    
    // כפתור חזרה לדף הבית (הפסקת המשחק)
    const menuBtn = document.createElement('button');
    menuBtn.textContent = "חזרה לתפריט";
    menuBtn.classList.add('modal-btn');
    menuBtn.addEventListener('click', () => {
        window.location.href = '../index.html'; // שימוש ב-BOM לניווט
    });
    content.appendChild(menuBtn);

    modal.appendChild(content);
    // הוספת המודאל ל-body כדי שהוא יופיע מעל כל התוכן הקיים
    //עד עכשיו זה היה רק בזיכרון ועכשיו זה נהיה פיזית וגלוי למשתמש
    document.body.appendChild(modal);
};

/**
 * @function addRandomTile
 * @description מוצאת מיקומים פנויים במערך הלוח ומגרילה אריח חדש (2 או 4).
 * @returns {void}
 */
const addRandomTile = () => {
    // שימוש ב-map ו-filter (HOF) למציאת אינדקסים שערכם null\
    // מכניס למערך את כל האינדרסים ומסנן אותם עד שישארו רק הריקים
    const emptyIndices = gameState.board
        .map((val, idx) => val === null ? idx : null)
        .filter(val => val !== null);

    if (emptyIndices.length > 0) {
        // הגרלת אינדקס מתוך רשימת המקומות הפנויים
        // בחירת אינדקס אקראי מתוך המערך של האינדקסים הריקים כדי למקם את האריח החדש
        const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        gameState.board[randomIndex] = {
            id: gameState.nextId++, // הקצאת מזהה ייחודי חדש
            value: Math.random() < 0.9 ? 2 : 4 // 90% סיכוי ל-2, 10% ל-4
        };
    }
};

/**
 * @function slide
 * @description מבצעת את לוגיקת החישוב המתמטית עבור שורה/עמודה בודדת.
 * דוחסת אריחים וממזגת מספרים זהים.
 * @param {Array<Tile|null>} row - מערך של אריחים בשורה שנבחרה.
 * @returns {Object} אובייקט עם השורה החדשה ודגל המסמן אם בוצע מיזוג.
 */
const slide = (row) => {
    // סינון אריחים קיימים מתוך השורה (הוצאת ה-null)
    //שמירת ערכים שלא ריקים בתוך מערך חדש כדי שנוכל לעשות עליהם בדיקות
    let filteredRow = row.filter(tile => tile !== null);
    // דגל המסמן אם בוצע מיזוג במהלך החישוב הזהך
    let mergedInThisSlide = false;

    // לולאה הבודקת אריחים סמוכים זהים
    for (let i = 0; i < filteredRow.length - 1; i++) {
        if (filteredRow[i].value === filteredRow[i + 1].value) {
            filteredRow[i].value *= 2; // הכפלת הערך
            gameState.score += filteredRow[i].value; // עדכון הניקוד המצטבר
            filteredRow.splice(i + 1, 1); // הסרת האריח השני שהתמזג
            mergedInThisSlide = true;
        }
    }
    // השלמת השורה ב-null עד לגודל הלוח (למשל 4)
    // בודק אם המערך של השורה החדשה קטןמ מהאורך שורה אם כן תוסיף במקומות האלה ריק
    while (filteredRow.length < gameState.size) filteredRow.push(null);
    return { newRow: filteredRow, merged: mergedInThisSlide };
};

/**
 * @function move
 * @description פונקציית העל המטפלת בתנועה.
 * הופכת את הלוח כך שניתן להשתמש בלוגיקה של slide עבור כל 4 הכיוונים.
 * @param {string} direction - הכיוון שהשחקנית בחרה (left, right, up, down).
 * @returns {void}
 */
const move = (direction) => {
    // אם המשחק כבר נגמר, אין צורך לבצע שום פעולה נוספת
    if (gameState.isOver) return;
    let hasChanged = false; // דגל המסמן אם בוצע שינוי כלשהו בלוח
    let anyMergeOccurred = false; // דגל המסמן אם היה מיזוג לצורך השמעת סאונד
    const size = gameState.size;

    for (let i = 0; i < size; i++) {
        let row = [];
        // בניית השורה/עמודה הרלוונטית לפי הכיוון שנבחר
        for (let j = 0; j < size; j++) {
         //השורה הזו מוודאת שאם לחצת "למעלה", המחשב יאסוף את המספרים בטורים, ואם לחצת "שמאלה", הוא יאסוף אותם בשורות.
            // חישוב האינדקס במערך הראשי בהתאם לכיוון התנועה: אם התנועה אופקית (left/right) נבנה שורה, אם אנכית (up/down) נבנה עמודה
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            row.push(gameState.board[index]);
        }

        // התאמת כיוון המערך לביצוע לוגיקת slide תמיד מצד אחד
        // אם התנועה היא שמאלה או למטה, נהפוך את השורה כדי שהחישוב יתבצע תמיד מימין לשמאל (או מלמטה למעלה)
        if (direction === 'left' || direction === 'down') row.reverse();
        const result = slide(row);
        if (result.merged) anyMergeOccurred = true;
        let newRow = result.newRow;
        if (direction === 'left' || direction === 'down') newRow.reverse();

        // עדכון מערך הלוח הראשי בערכים החדשים
        for (let j = 0; j < size; j++) {
            let index = (direction === 'left' || direction === 'right') ? (i * size + j) : (j * size + i);
            if (gameState.board[index] !== newRow[j]) hasChanged = true;
            gameState.board[index] = newRow[j];
        }
    }

    // אם בוצע שינוי (תנועה או מיזוג) - מעדכנים את המשחק
    if (hasChanged) {
        addRandomTile(); // הוספת אריח חדש עקב התנועה
        renderBoard(); // עדכון ויזואלי
        
        // בדיקת סוף משחק - האם נותרו מהלכים אפשריים?
        if (checkGameOver()) {
            gameState.isOver = true;
            clearInterval(gameState.timerInterval); // עצירת השעון
            saveFinalScore(); // שמירת התוצאה הסופית
            setTimeout(() => {
                showGameModal(`המשחק נגמר! ניקוד סופי: ${gameState.score}`);
            }, 300);
        }
    }
};

/**
 * @function checkGameOver
 * @description בודקת אם הלוח מלא ואין יותר אפשרויות מיזוג בשום כיוון.
 * @returns {boolean} אמת אם המשחק הסתיים, שקר אם ניתן להמשיך.
 */
const checkGameOver = () => {
    // אם יש מקום ריק - המשחק לא נגמר
    if (gameState.board.includes(null)) return false;
    const size = gameState.size;
    for (let i = 0; i < gameState.board.length; i++) {
        const row = Math.floor(i / size);
        const col = i % size;
        const current = gameState.board[i].value;
        const neighbors = [];
        // בדיקת שכן מימין ושכן מלמטה לצורך אפשרות מיזוג עתידית
        // אם יש שכן מימין (כלומר לא בעמודה האחרונה) מוסיפים אותו לרשימת השכנים לבדיקה
        if (col < size - 1) neighbors.push(gameState.board[i + 1]);
        if (row < size - 1) neighbors.push(gameState.board[i + size]);
        // אם יש שכן עם אותו ערך - המשחק לא נגמר כי אפשר למזג
        if (neighbors.some(n => n && n.value === current)) return false;
    }
    return true; // הלוח מלא ואין מיזוגים אפשריים
};

/**
 * @function saveFinalScore
 * @description מבצעת שמירה של נתוני המשחק ל-LocalStorage בפורמט אובייקט מורכב.
 * @returns {void}
 */
const saveFinalScore = () => {
    const currentName = localStorage.getItem('2048_username') || 'אורח';
    // שליפת טבלת השיאים הקיימת מה-LocalStorage או יצירת מערך חדש אם אין נתונים
    // טבלת השיאים נשמרת כ-JSON של מערך אובייקטים, כאשר כל אובייקט מייצג שיא עם שם, ניקוד, זמן ותאריך
    const records = JSON.parse(localStorage.getItem('2048_records')) || [];
    const timeStr = document.querySelector('#timer').textContent;
    
    // יצירת אובייקט שיא חדש הכולל את כל הסטטיסטיקות הנדרשות
    const newRecord = {
        name: currentName,
        score: gameState.score,
        time: timeStr,
        date: new Date().toLocaleDateString()
    };
    
    records.push(newRecord);
    // מיון מותאם אישית של מערך השיאים מהגבוה לנמוך
    records.sort((a, b) => b.score - a.score);
    // שמירת 10 התוצאות הטובות ביותר ב-LocalStorage
    localStorage.setItem('2048_records', JSON.stringify(records.slice(0, 10)));
};
// הימנ 
/**
 * @event window#keydown 
 * @description מאזין לאירועי מקלדת (keydown) ומניע את המשחק בעזרת החיצים.
 */
window.addEventListener('keydown', (e) => {
    // בדיקה אם המקשים שנלחצו הם חיצים (ArrowUp, ArrowDown, ArrowLeft, ArrowRight)
    // אם כן, מניע את המשחק בכיוון המתאים על ידי קריאה לפונקציית move עם הכיוון המתורגם
    // שימוש ב-String.replace כדי להמיר את שם המקשים לפורמט המתאים לפונקציית move (למשל "ArrowLeft" -> "left")
    // מניע את המשחק רק אם המקשים הם חיצים, ומונע את גלילת הדף בעת שימוש בחיצים
    if (e.key.includes('Arrow')) {
        e.preventDefault(); // מניעת גלילת הדף בעת שימוש בחיצים
        // קריאה לפונקציית move עם הכיוון המתורגם מהמקשים (למשל "ArrowLeft" -> "left")
        move(e.key.replace('Arrow', '').toLowerCase());
    }
});

// הפעלת פונקציית ה-init מיד עם טעינת הסקריפט
initGame();