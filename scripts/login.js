/**
 * @fileoverview מנהל את לוגיקת הכניסה והגדרות השחקן בדף הבית.
 */

/**
 * @function initLogin
 * @description מאזין לאירוע טעינת ה-DOM ומגדיר את המאזין לשליחת הטופס.
 */
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.querySelector('#login-form');
    const nameInput = document.querySelector('#username');
    const levelSelect = document.querySelector('#difficulty');

    /**
     * @event loginForm#submit
     * @description מטפל בשמירת נתוני המשתמש והעברתם לדף המשחק דרך URL Parameters.
     * @param {Event} event - אובייקט האירוע של שליחת הטופס.
     */
    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const playerName = nameInput.value.trim();
        const boardSize = levelSelect.value;

        localStorage.setItem('2048_username', playerName);
        localStorage.setItem('2048_size', boardSize);
// העברת נתוני השחקן והגדרות המשחק לדף המשחק דרך URL Parameters
        window.location.href = './pages/play.html?size=' + boardSize;
    });
});