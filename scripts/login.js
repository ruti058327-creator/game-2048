document.addEventListener('DOMContentLoaded', () => { // ממתין שה-HTML יסיים להיטען לפני הרצת הקוד
    const loginForm = document.querySelector('#login-form'); // מוצא את אלמנט הטופס ב-HTML
    const nameInput = document.querySelector('#username'); // מוצא את שדה הזנת השם
    const levelSelect = document.querySelector('#difficulty'); // מוצא את תפריט בחירת רמת הקושי

    loginForm.addEventListener('submit', (event) => { // מאזין לאירוע לחיצה על כפתור "התחל משחק"
        event.preventDefault(); // עוצר את רענון הדף האוטומטי שקורה כששולחים טופס
        const playerName = nameInput.value.trim(); // שומר את השם שהוקלד ומנקה רווחים מיותרים
        const boardSize = levelSelect.value; // שומר את גודל הלוח שנבחר (4 או 5)

        localStorage.setItem('2048_username', playerName); // שומר את שם השחקנית בזיכרון של הדפדפן לשימוש עתידי
        localStorage.setItem('2048_size', boardSize); // שומר את גודל הלוח שנבחר בזיכרון הדפדפן

        // מעביר את השחקנית לדף המשחק ומוסיף את גודל הלוח כפרמטר בכתובת (size=4)
        window.location.href = './pages/game.html?size=' + boardSize; 
    });
});