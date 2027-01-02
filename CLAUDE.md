# CLAUDE.md – Redesign שווארמה הגלגל

## על הפרויקט
- אתר הזמנות של דוכן "שווארמה הגלגל". אתר סטטי: `hagalgal.html` (מבנה + CSS) ו-`hagalgal.js` (לוגיקה, ES module).
- האתר החי מתפרסם ב-**GitHub Pages מענף `main`** (שורש המאגר): https://shawarmahagalgal.github.io/shawarma-hagalgal/
  כל מה שמגיע ל-main עולה לאוויר. לכן main הוא קו אדום.
- ההזמנות נשמרות ב-**Firebase Realtime Database** (`Orders/`) והמלאי מתעדכן שם. זה מסד הנתונים **החי** של העסק.

## כללי ברזל (אין חריגה בלי אישור מפורש בצ'אט)
- עובדים **רק** בענף `redesign-2026`. אסור לעבור ל-main, לשנות אותו, למזג אליו או לדחוף אליו.
- אין merge, אין Pull Request ל-main, אין שינוי בהגדרות GitHub Pages ואין פרסום מכל סוג.
- push לענף `redesign-2026` בלבד, ורק אחרי שאישרתי.
- commit קטן ומתואר אחרי כל שלב משמעותי, כדי שתמיד אפשר יהיה לחזור אחורה.
- נקודת חזרה קבועה לגרסה המקורית: התגית `original-before-redesign`.
- לא מבצעים פעולות הרסניות (reset --hard, מחיקת ענפים/קבצים, force push).

## Firebase
- הבעלים אישר (19.12.2026) לשלוח הזמנות בדיקה מהאתר המקומי כשהעסק סגור. הן מגיעות למערכת האמיתית ומורידות מלאי אמיתי, לכן לשלוח רק כשצריך, ולסמן אותן בשם "בדיקה".
- לא משנים את `firebaseConfig`, את `config/is_shop_open` או את המלאי ידנית.

## עיקרון מנחה: Maximum Visual Impact, Minimum Ordering Friction
הלקוח צריך להתלהב מהאתר, אבל לא לחשוב פעמיים כדי להזמין שווארמה.

### מותר ומועדף
- שדרוג CSS, טיפוגרפיה, צבעים, תמונות, אנימציות, מעברים ומיקרו-אינטראקציות.
- הוספת classes ועטיפות (wrapper) ל-HTML קיים לצורכי עיצוב.
- קבצי CSS/JS חדשים לאפקטים ויזואליים בלבד, מופרדים מהלוגיקה (למשל `redesign.css`, `effects.js`).

### אסור בלי אישור מפורש
- לשנות, לשכתב או למחוק פונקציות קיימות ב-`hagalgal.js`, ובמיוחד:
  `addOrder`, `sendOrders`, `addConstantFieldsToOrders`, `updatePrice`, `updateShippingFee`,
  `updateOrderReview`, `removeOrder`, `buildOrderView`, `initInventory`, `applyInventoryToView`,
  `updateInventory`, `updateCount`, `initInventoryWrapper`, `loadOrdersPage`, `togglePhone`.
- לשנות או למחוק `id`, `name`, `value` של שדות, radio/checkbox או event handlers שהלוגיקה נשענת עליהם.
  ids קריטיים לדוגמה: `order-page`, `preview-page`, `name`, `phone`, `shipping`, `addressTextBox`,
  `shippingFee`, `price`, `overallPrice`, `orderOptions`, `wrappingOptions`, `drinksOptions`, `sidesOptions`,
  `ShawarmaCheckBox`, `drinksCheckBox`, `sidesCheckBox`, `dishComments`, `previewOrders`, `previewTotal`,
  וכל `input[name="paymentOption"]`. לפני שינוי HTML: לבדוק ב-`hagalgal.js` מה תלוי בו.
- להוסיף עמודים, מסכים, שלבים, חלונות קופצים או שדות לתהליך ההזמנה.
- להזיז או להסתיר כפתורים קיימים, או לשנות את מה שהם עושים.
- לשנות מחירים, טקסטים של מנות/אפשרויות, מספרי טלפון או הודעות תשלום.
- אם יש סיבה טכנית לגעת בלוגיקה: לעצור, להסביר בצ'אט ולחכות לאישור.

### ביצועים וחוויה
- אנימציה אף פעם לא חוסמת לחיצה ולא מעכבת הוספה לעגלה.
- כפתורי ההזמנה תמיד זמינים ונגישים, במיוחד במובייל (Mobile-first).
- האתר בעברית, RTL.
- לכבד `prefers-reduced-motion`.
- תמונות WebP/AVIF עם lazy loading. האתר חייב להיטען מהר גם ב-4G.
- לבדוק שמצב כהה (dark mode) של הטלפון לא שובר צבעים (היה תיקון כזה בעבר).

## לפני שמתחילים לעצב (שלב א')
לתעד את מצב הבסיס: מספר הלחיצות בזרימת ההזמנה הנפוצה, צילומי מסך במחשב ובמובייל, וציון Lighthouse.
אחרי ה-Redesign: אותו מספר לחיצות או פחות, כל ה-ids והפונקציות עובדים, וציון ביצועים לא נמוך יותר.

## הרצה מקומית
אתר סטטי, אין build. פותחים את `hagalgal.html` דרך שרת מקומי (לא file://, בגלל ה-ES module):
- VS Code: התוסף Live Server, ואז Go Live, או
- `npx serve .` (דורש Node.js) או `python -m http.server 5500`.

## תפריט עם תמונות (גרסה 2)
- `menu.js` ו-`menu.css` הם שכבת תצוגה מעל הטופס המקורי. הם מפעילים את `hagalgal.js` ולא מחליפים אותו.
- סוג הבשר והטקסטים מוגדרים בראש `menu.js` (`MEAT`, `DISHES`). התמונות ב-`assets/menu/`.
- ב-localhost זו תצוגה מקדימה: התפריט תמיד פתוח ושום הזמנה לא נשלחת.
- "נגמר הבשר": `today.js` מאזין ל-`config/menu/spit/out` (נקבע באתר הניהול, `spit.js`), ו-`menu.js` חוסם את המנות מיד.
- בכל שינוי ב-css/js מעלים את מספר ה-`?v=` ב-`hagalgal.html`.
- חזרה לאתר הקודם: ענף `site-before-menu-v2`.

## חמגשית שמתמלאת ונעיצת מיקום
- `assets/tray/`: בסיס לכל סוג בשר ושכבה שקופה לכל סלט. המיקומים ב-`TRAY` בראש `menu.js`.
- `pin.js`: מפה (Leaflet מקומי + OpenStreetMap) שנטענת רק בלחיצה. הנקודה נשמרת בהזמנה כ-`location` ונמחקת אחרי המסירה.
- רעיון להמשך: אותו דבר לפיתה.
