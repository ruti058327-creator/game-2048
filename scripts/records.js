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
    const scores = JSON.parse(localStorage.getItem('2048_records')) || [];
    
    while (recordsBody.firstChild) {
        recordsBody.removeChild(recordsBody.firstChild);
    }
    
    scores.forEach(record => {
        const row = document.createElement('tr');
        
        const nameCell = document.createElement('td');
        nameCell.textContent = record.name;
        
        const scoreCell = document.createElement('td');
        scoreCell.textContent = record.score;

        const timeCell = document.createElement('td');
        timeCell.textContent = record.time || "---";
        
        row.appendChild(nameCell);
        row.appendChild(scoreCell);
        row.appendChild(timeCell);
        recordsBody.appendChild(row);
    });
};

displayRecords();