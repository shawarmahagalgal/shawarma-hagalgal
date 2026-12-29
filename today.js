// מה על הגלגל היום: סוג הבשר, המחירים, הסלטים שנגמרו והמלאי של טורטיות וחמגשיות, כפי שנשמרו באתר הניהול.
// קריאה בלבד. אם לא נשמר כלום (או שאין חיבור), נשארים הערכים שכתובים ב-hagalgal.html.
import { getDatabase, get, onValue, ref } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

// לא תמיד נמכר: "אין" עד שמסמנים אותו "יש" בניהול (שם נשמר false)
const SOMETIMES = ["לימון כבוש"];
const count = (n) => (Number.isInteger(n) && n >= 0 ? n : undefined);

// "נגמר הבשר" באתר הניהול: מתעדכן מיד, גם אצל מי שכבר נמצא באתר
onValue(ref(getDatabase(), "config/menu/spit/out"), (snapshot) => {
    window.hagalgalNoMeat = snapshot.val() === true;
    document.dispatchEvent(new Event("hagalgal:meat"));
}, (error) => console.error("Error loading the meat status:", error));

window.hagalgalToday = get(ref(getDatabase(), "config/")).then((snapshot) => {
    const config = snapshot.val() || {}, menu = config.menu || {}, inventory = config.inventory || {}, off = config.toppingsOut || {};
    const meat = menu.meat || "entrecote", p = (menu.prices && menu.prices[meat]) || {};
    return {
        meat,
        prices: { "בפיתה": p.pita, "בלאפה": p.lafa, "טורטיות": p.tortilla, "חמגשית": p.tray },
        out: Object.keys(off).filter((name) => off[name] === true && !SOMETIMES.includes(name)),   // נגמר היום: מוצג מחוק
        hidden: SOMETIMES.filter((name) => off[name] !== false),                                  // לא נמכר כרגע: לא מוצג בכלל
        stock: { "טורטיות": count(inventory.tortilla), "חמגשית": count(inventory.tray) }
    };
}).catch((error) => { console.error("Error loading today's menu:", error); return null; });
