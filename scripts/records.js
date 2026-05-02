const displayRecords = () => { // פונקציה שבונה את טבלת השיאים ב-HTML
    const recordsBody = document.querySelector('#records-body'); // מציאת גוף הטבלה
    const scores = JSON.parse(localStorage.getItem('2048_records')) || []; // שליפת הנתונים מהזיכרון
    
    recordsBody.innerHTML = ''; // ניקוי הטבלה לפני מילוי חדש
    
    scores.forEach(record => { // מעבר על כל שיא ברשימה
        const row = document.createElement('tr'); // יצירת שורה חדשה
        
        const nameCell = document.createElement('td'); // תא לשם
        nameCell.textContent = record.name;
        
        const scoreCell = document.createElement('td'); // תא לניקוד
        scoreCell.textContent = record.score;

        const timeCell = document.createElement('td'); // תא חדש עבור הזמן
        timeCell.textContent = record.time || "---"; // הצגת הזמן שנשמר (או סימון אם אין)
        
        row.appendChild(nameCell); // הוספת התאים לשורה בסדר הנכון
        row.appendChild(scoreCell);
        row.appendChild(timeCell);
        recordsBody.appendChild(row); // הוספת השורה המלאה לטבלה ב-HTML
    });
};

displayRecords(); // הפעלה אוטומטית ברגע שהדף נטען