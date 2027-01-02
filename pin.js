// נעיצת מיקום למשלוח. לא חובה: הכתובת הכתובה נשארת, והנקודה עוזרת לשליח לנווט בתוך הקיבוץ.
// המפה (Leaflet + OpenStreetMap) נטענת רק כשלוחצים על הכפתור. המיקום של הטלפון נקרא רק אחרי לחיצה ואישור.
(function () {
    "use strict";
    const HOME = [31.7300, 34.8345];   // כפר מנחם: כאן המפה נפתחת
    const $ = (id) => document.getElementById(id);
    const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const btn = (cls, text, fn) => { const b = make("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
    const ship = $("shipping"), address = $("addressTextBox");
    if (!ship || !address || !("HTMLDialogElement" in window)) return;
    window.hagalgalPin = null;
    address.placeholder = "כתובת: שכונה, בית, שם המשפחה";

    /* ---------- הכפתור מתחת לכתובת ---------- */
    const row = make("div", "pin-row"), openBtn = btn("pin-open", "", openMap), drop = btn("pin-drop", "הסרה", () => { window.hagalgalPin = null; show(); });
    row.append(openBtn, drop);
    address.closest("label").after(row);
    function show() {
        const on = !!window.hagalgalPin;
        row.hidden = !ship.checked;
        drop.hidden = !on;
        openBtn.classList.toggle("on", on);
        openBtn.textContent = on ? "המיקום נשמר ✓ לשינוי" : "לנעוץ מיקום במפה, כדי שהשליח ימצא";
    }
    ship.addEventListener("change", () => { if (!ship.checked) window.hagalgalPin = null; show(); });
    show();

    /* ---------- המפה: מזיזים אותה מתחת לסיכה ---------- */
    let map = null, loading = null;
    const dialog = make("dialog", "pin-dialog"), box = make("div", "pin-map"), msg = make("p", "pin-msg");
    dialog.setAttribute("aria-label", "נעיצת מיקום למשלוח");
    msg.setAttribute("role", "status");
    const marker = make("div", "pin-mark");
    marker.innerHTML = '<svg viewBox="0 0 32 42" aria-hidden="true"><path d="M16 41S30 25 30 15A14 14 0 1 0 2 15c0 10 14 26 14 26z" fill="#ff6a2b" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="#fff"/></svg>';
    const save = btn("go", "זה המקום", () => {
        const c = map.getCenter();
        window.hagalgalPin = { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) };
        show(); dialog.close();
    });
    const here = btn("pin-here", "המיקום שלי עכשיו", locate);
    const acts = make("div", "pin-acts"); acts.append(here, save);
    const head = make("div", "pin-head"); head.append(make("b", "", "הזיזו את המפה עד שהסיכה על הבית"), btn("x", "✕", () => dialog.close()));
    head.lastChild.setAttribute("aria-label", "סגירה");
    const stage = make("div", "pin-stage"); stage.append(box, marker);
    dialog.append(head, stage, msg, acts);
    document.body.append(dialog);
    window.addEventListener("popstate", () => { if (dialog.open) dialog.close(); });

    function load() {
        return loading = loading || new Promise((ok, fail) => {
            const css = make("link"); css.rel = "stylesheet"; css.href = "assets/leaflet/leaflet.css";
            const js = make("script"); js.src = "assets/leaflet/leaflet.js";
            js.onload = ok; js.onerror = () => { loading = null; js.remove(); fail(new Error("map")); };
            document.head.append(css, js);
        });
    }
    async function openMap() {
        msg.textContent = "";
        save.disabled = true;
        dialog.showModal();
        try { await load(); } catch (e) { msg.textContent = "המפה לא נטענה. אפשר להמשיך רק עם הכתובת."; return; }
        if (!map) {
            map = window.L.map(box, { zoomControl: false, inertia: false, center: HOME, zoom: 16, minZoom: 11, maxZoom: 19 });
            let seen = false;
            const tiles = window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
            tiles.on("tileload", () => { if (!seen) { seen = true; msg.textContent = ""; } });
            tiles.on("tileerror", () => { if (!seen) msg.textContent = "תמונת המפה לא נטענה. אפשר להשתמש ב״המיקום שלי עכשיו״, או להמשיך רק עם הכתובת."; });
            map.attributionControl.setPrefix(false);
            window.L.control.zoom({ position: "topleft" }).addTo(map);
        }
        map.invalidateSize();
        if (window.hagalgalPin) map.setView(window.hagalgalPin, 18);
        save.disabled = false;
    }
    function locate() {
        if (!map) return;
        if (!navigator.geolocation) { msg.textContent = "הטלפון לא נותן מיקום. אפשר להזיז את המפה ידנית."; return; }
        msg.textContent = "מחפש את המיקום שלך...";
        navigator.geolocation.getCurrentPosition((p) => {
            msg.textContent = p.coords.accuracy > 60 ? "המיקום לא מדויק, כדאי להזיז את המפה לבית" : "";
            map.setView([p.coords.latitude, p.coords.longitude], 18);
        }, () => { msg.textContent = "לא קיבלנו מיקום. אפשר להזיז את המפה ידנית."; }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    }
})();
