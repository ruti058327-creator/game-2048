/**
 * @fileoverview מנהל את הצגת טבלת השיאים השמורה ב-LocalStorage.
 */

/**
 * @function displayRecords
 * @description שולף את נתוני השיאים, ממיין אותם ומציג אותם בטבלה ב-DOM.
 * @returns {void}
 */
const displayRecords = () => {
    const recordsBody = document.querySelector('#records-body');
    // שליפת נתוני השיאים מ-LocalStorage או יצירת מערך ריק אם אין נתונים
    const scores = JSON.parse(localStorage.getItem('2048_records')) || [];
    //אחרי ששמתי את הנתונים אני רוצה למחוק את הלוח כדי להחזיר אותם בצורה ממוינת
    while (recordsBody.firstChild) {
        recordsBody.removeChild(recordsBody.firstChild);
    }
    
    scores.forEach(record => {
        const row = document.createElement('tr');
        // יצירת תאים עבור שם השחקן, הניקוד והזמן (אם קיים)
        const nameCell = document.createElement('td');
        nameCell.textContent = record.name;
        
        const scoreCell = document.createElement('td');
        scoreCell.textContent = record.score;

        const timeCell = document.createElement('td');
        timeCell.textContent = record.time || "---";
        // הוספת התאים לשורה והוספת השורה לטבלה
//מקודם יצרנו רק את התאים ועכשיו אנחנו מכניסים לטבלה
        row.appendChild(nameCell);
        row.appendChild(scoreCell);
        row.appendChild(timeCell);
        recordsBody.appendChild(row);
    });
};

displayRecords();