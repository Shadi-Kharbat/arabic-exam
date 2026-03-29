# אתגר אלופי הדקדוק בערבית

פרויקט מוכן לפרסום ב-GitHub Pages עם:
- `index.html` — דף תלמידים
- `teacher.html` — דף מורה לצפייה בציונים
- `style.css` — עיצוב
- `app.js` — לוגיקת התלמידים
- `teacher.js` — לוגיקת דשבורד המורה
- `config.js` — סיסמת מורה והגדרות Firebase

## איך לפרסם ב-GitHub
1. צור Repository חדש ב-GitHub.
2. העלה את כל הקבצים כפי שהם.
3. היכנס ל-Settings > Pages.
4. תחת Source בחר Deploy from a branch.
5. בחר branch ראשי (`main`) ותיקיית root.
6. שמור.
7. ייווצר לך לינק ציבורי לדף התלמידים: `https://YOUR-USERNAME.github.io/REPO/`
8. דף המורה יהיה: `https://YOUR-USERNAME.github.io/REPO/teacher.html`

## איך להפעיל שמירת ציונים אמיתית
כדי שציוני התלמידים יישמרו ויופיעו לכל המורים/מחשבים, מומלץ לחבר Firebase Firestore.

### שלבים
1. פתח פרויקט ב-Firebase.
2. הפעל Firestore Database.
3. ב-Web App קבל את פרטי ה-config.
4. הכנס אותם לקובץ `config.js` במקום `PUT_YOUR...`.
5. פרסם שוב ל-GitHub.

### Firestore Rules בסיסיים לניסיון ראשוני
> מומלץ בהמשך לחזק אבטחה, אך לצורך התחלה:

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /scores/{document=**} {
      allow read, write: if true;
    }
  }
}
```

## הערה חשובה
אם Firebase לא מוגדר, המבחן עדיין יעבוד, אבל שמירת הציונים תהיה מקומית רק באותו דפדפן דרך `localStorage`.
