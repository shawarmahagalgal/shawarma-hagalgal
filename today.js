// מה על הגלגל היום: סוג הבשר, המחירים, הסלטים שנגמרו והמלאי של טורטיות וחמגשיות, כפי שנשמרו באתר הניהול.
// קריאה בלבד. אם לא נשמר כלום (או שאין חיבור), נשארים הערכים שכתובים ב-hagalgal.html.
import { getDatabase, get, ref } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const count = (n) => (Number.isInteger(n) && n >= 0 ? n : undefined);

window.hagalgalToday = get(ref(getDatabase(), "config/")).then((snapshot) => {
    const config = snapshot.val() || {}, menu = config.menu || {}, inventory = config.inventory || {};
    const meat = menu.meat || "entrecote", p = (menu.prices && menu.prices[meat]) || {};
    return {
        meat,
        prices: { "בפיתה": p.pita, "בלאפה": p.lafa, "טורטיות": p.tortilla, "חמגשית": p.tray },
        out: Object.keys(config.toppingsOut || {}),
        stock: { "טורטיות": count(inventory.tortilla), "חמגשית": count(inventory.tray) }
    };
}).catch((error) => { console.error("Error loading today's menu:", error); return null; });
