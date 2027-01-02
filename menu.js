/* =========================================================
   שווארמה הגלגל – תפריט עם תמונות (גרסה 2)
   שכבת תצוגה בלבד: כל הוספה, הסרה ושליחה עוברת דרך הטופס המקורי
   וכפתורי hagalgal.js. מחירים, תוספות ומלאי נקראים מהטופס.
   ========================================================= */
(function () {
    "use strict";
    /* ---------- כאן מחליפים את סוג הבשר והטקסטים ---------- */
    // תצוגה מקדימה במחשב: התפריט תמיד פתוח, ושום הזמנה לא נשלחת
    const PREVIEW = location.hostname === "localhost";
    // סוג הבשר, המחירים ומלאי הטורטיות/חמגשיות מגיעים מאתר הניהול (today.js). עד שהם נטענים: אנטריקוט
    const MEATS = { entrecote: "אנטריקוט", veal: "עגל", pargit: "פרגית" };
    let meat = MEATS.entrecote, stock = {}, noMeat = false;   // noMeat = לחצו "נגמר הבשר" בניהול
    const DISHES = [
        { value: "טורטיות", name: "זוג טורטיות צרובות", desc: () => "4 חצאי טורטיות", img: "tortilla", tag: "חדש" },
        { value: "בפיתה",   name: "פיתה",    desc: () => meat + " מהגלגל, עם מה שתבחרו", img: "pita" },
        { value: "בלאפה",   name: "לאפה",    desc: () => "לאפה מפנקת, מלאה בבשר", img: "lafa" },
        { value: "חמגשית",  name: "חמגשית",  desc: () => meat + " וסלטים במגשית", img: "gahelet" }
    ];
    const SIDES = [
        { value: "ציפס",   name: "צ׳יפס",   img: "fries" },
        { value: "פוטטוס", name: "פוטטוס",  img: "potatoes" }
    ];
    const DRINKS = [
        { value: "קולה", name: "פחית קולה", img: "cola" },
        { value: "זירו", name: "פחית זירו", img: "zero" }
    ];
    const HOT = ["חריף", "חריף מאוד"];   // "הכול" לא כולל חריף

    // החמגשית שמתמלאת: תמונה של מגשית עם הבשר, ומעליה שכבה לכל סלט. [קובץ, שמאל%, למעלה%, רוחב%, היפוך]
    const TRAY = {
        "פטרוזיליה": ["parsley", 9.33, 11.86, 20.78],
        "בצל סומק": ["onion", 26.22, 12.33, 21.67],
        "עגבניה ומלפפון": ["tomato", 43.56, 10.81, 22.33],
        "כרוב לבן": ["white", 9.22, 32.21, 21.67],
        "כרוב סגול במיונז": ["purple", 27.0, 33.6, 22.22],
        "מלפפון חמוץ": ["pickle", 46.11, 34.77, 18.67],
        "חומוס": ["hummus", 69.0, 11.63, 21.0],
        "טחינה": ["tahini", 69.22, 28.26, 20.67],
        "עמבה": ["amba", 69.22, 41.98, 21.11],
        "חריף": ["hot", 13.11, 64.53, 71.89],
        "חריף מאוד": ["hot", 13.11, 67.73, 71.89, true]
    };

    const $ = (id) => document.getElementById(id);
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const input = (group, value) => document.querySelector(`input[name="${group}"][value="${value}"]`);
    const priceOf = (group, value) => (value ? parseInt(input(group, value).dataset.price, 10) : 0);
    const src = (img) => `assets/menu/${img}.webp`;
    const G = { dish: "wrappingOption", side: "sideOption", drink: "drinkOption" };
    const ALL_TOPPINGS = [...document.querySelectorAll('input[name="options"]')].map((i) => i.value);
    let TOPPINGS = ALL_TOPPINGS.filter((v) => v !== "לימון כבוש"), OUT = [];   // OUT = נגמר היום
    const live = (list, g) => list.filter((d) => input(g, d.value));
    const find = (list, v) => list.find((d) => d.value === v);
    const soldOut = (g, v) => input(g, v).disabled || (g === G.dish && noMeat) ||
        (g === G.dish && stock[v] !== undefined && cart.filter((o) => o.dish === v).length >= stock[v]);

    let cart = [];   // mirrors the order list inside hagalgal.js, same order

    /* ---------- bridge to the original form ---------- */
    function quietly(fn) {          // the site's pop-ups are replaced by on-page messages
        const a = window.alert, c = window.confirm, said = [];
        window.alert = (m) => said.push(String(m));
        window.confirm = () => true;
        try { fn(); } finally { window.alert = a; window.confirm = c; }
        return said;
    }
    const lines = () => document.querySelectorAll("#orderReviewList .order-button");
    function addOne(o, had) {       // had = המנה כבר הייתה בהזמנה, רק משנים או מחזירים אותה
        if ((o.dish && !(had && noMeat) && soldOut(G.dish, o.dish)) || (o.side && soldOut(G.side, o.side)) || (o.drink && soldOut(G.drink, o.drink))) return false;
        document.querySelectorAll('#orderForm input[name="options"], #orderForm input[name="wrappingOption"], #orderForm input[name="sideOption"], #orderForm input[name="drinkOption"]')
            .forEach((i) => { i.checked = false; });
        $("ShawarmaCheckBox").checked = !!o.dish;
        $("sidesCheckBox").checked = !!o.side;
        $("drinksCheckBox").checked = !!o.drink;
        let last;
        for (const k of ["dish", "side", "drink"]) if (o[k]) { last = input(G[k], o[k]); last.checked = true; }
        if (o.dish) o.top.forEach((t) => { input("options", t).checked = true; });
        $("dishComments").value = o.note || "";
        last.dispatchEvent(new Event("change", { bubbles: true }));   // the form recalculates the price
        const before = lines().length;
        quietly(() => $("addOrderBtn").click());
        if (lines().length !== before + 1) return false;
        cart.push({ ...o, price: priceOf(G.dish, o.dish) + priceOf(G.side, o.side) + priceOf(G.drink, o.drink) });
        return true;
    }
    function removeAt(i) { lines()[i].click(); cart.splice(i, 1); }

    /* ---------- menu ---------- */
    const TABS = [["dishes", "שווארמה"], ["sides", "מטוגנים"], ["drinks", "שתייה"]];
    const marks = [];   // "2 בהזמנה" ליד כל מנה, כולל מה שנבחר "ליד" מנה אחרת
    // המינוס בתפריט: מוריד את האחרון שנוסף. קודם מה שהוזמן לבד, ואם אין, את מה שנבחר "ליד" מנה (המנה נשארת)
    function takeOne(k, d) {
        const last = (test) => cart.reduce((a, o, i) => (test(o) ? i : a), -1);
        const alone = last((o) => o[k] === d.value && (k === "dish" || !o.dish));
        if (alone >= 0) removeAt(alone);
        else {
            const at = last((o) => o[k] === d.value);
            if (at < 0) return;
            const dish = { ...cart[at], [k]: "" };
            removeAt(at);
            addOne(dish, true);
        }
        render();
        toast("הורדנו: " + d.name);
    }
    function row(d, k, onAdd) {
        const g = G[k], b = el("div", "item"), tap = el("button", "item-tap"); tap.type = "button";
        if (d.tag) tap.append(el("span", "tag", d.tag));
        tap.append(el("span", "item-name", d.name));
        const desc = el("span", "item-desc"), price = el("span", "item-price");
        if (d.desc) tap.append(desc);
        tap.append(price);
        const p = el("div", "item-pic"), i = new Image();
        i.src = src(d.img); i.alt = ""; i.loading = "lazy"; i.decoding = "async";
        const count = el("span", "count");
        const less = el("button", "minus", "−"); less.type = "button"; less.setAttribute("aria-label", "הסרת " + d.name);
        less.addEventListener("click", () => { takeOne(k, d); if (less.hidden) tap.focus({ preventScroll: true }); });
        p.append(i, count, el("span", "plus", "+"), less);
        b.append(tap, p);
        tap.addEventListener("click", () => { if (!known) { askWho(); return; } onAdd(); });
        const mark = () => {
            const c = cart.filter((o) => o[k] === d.value).length, off = soldOut(g, d.value);
            if (d.desc) desc.textContent = d.desc();
            if (i.getAttribute("src") !== src(d.img)) i.src = src(d.img);
            price.textContent = "₪" + priceOf(g, d.value);
            count.textContent = c + " בהזמנה"; count.hidden = less.hidden = !c;
            b.classList.toggle("off", off); tap.disabled = off;
        };
        new MutationObserver(mark).observe(input(g, d.value), { attributes: true, attributeFilter: ["disabled"] });
        marks.push(mark); mark();
        return b;
    }
    function section(id, title, rows) {
        const s = el("section", "sec sec-" + id); s.id = "sec-" + id;
        const list = el("div", "items"); list.append(...rows);
        s.append(el("h2", "", title), list);
        return s;
    }
    // צ׳יפס, פוטטוס ופחיות אפשר להזמין גם לבד: לחיצה אחת, שורה אחת בהזמנה
    const quick = (k) => (d) => row(d, k, () => {
        if (addOne({ top: [], [k]: d.value })) { render(); toast(d.name + " בהזמנה"); }
    });
    $("menu").append(
        section("dishes", "שווארמה", live(DISHES, G.dish).map((d) => row(d, "dish", () => openDish(d)))),
        section("sides", "מטוגנים", live(SIDES, G.side).map(quick("side"))),
        section("drinks", "שתייה", live(DRINKS, G.drink).map(quick("drink")))
    );
    // נגמר הבשר: המנות נחסמות, ומי שכבר בחר מנה מתבקש להסיר אותה לפני השליחה
    const meatNote = el("p", "out-note", "הבשר נגמר להיום, סליחה! צ׳יפס, פוטטוס ושתייה עדיין אפשר להזמין.");
    $("sec-dishes").querySelector("h2").after(meatNote);
    const cartNote = el("div", "out-note cart-note"), dropDishes = el("button", "", "הסרת המנות"); dropDishes.type = "button";
    cartNote.append(el("span", "", "הבשר נגמר ממש עכשיו, סליחה! כדי לשלוח את השאר צריך להסיר את המנות עם הבשר."), dropDishes);
    $("cartList").before(cartNote);
    const stuck = () => noMeat && cart.some((o) => o.dish);
    dropDishes.addEventListener("click", () => {
        for (let i = cart.length - 1; i >= 0; i--) if (cart[i].dish) removeAt(i);
        render(); if (!cart.length) close();
    });
    function meatChanged() { noMeat = window.hagalgalNoMeat === true; meatNote.hidden = !noMeat; render(); }
    const showToday = () => { $("today").textContent = "היום: גלגל " + meat; marks.forEach((m) => m()); };
    showToday();
    if (window.hagalgalToday) window.hagalgalToday.then((t) => {
        if (!t) return;
        meat = MEATS[t.meat] || meat;
        stock = t.stock;
        if (t.meat === "pargit") DISHES.find((d) => d.value === "חמגשית").img = "tray-pargit";   // תמונה עם פרגית במגשית
        OUT = ALL_TOPPINGS.filter((v) => t.out.includes(v));
        TOPPINGS = ALL_TOPPINGS.filter((v) => !t.out.includes(v) && !t.hidden.includes(v));
        for (const [value, price] of Object.entries(t.prices)) {
            if (Number.isInteger(price) && price > 0 && input(G.dish, value)) input(G.dish, value).dataset.price = price;
        }
        showToday();
    });
    const tabs = TABS.map(([id, label]) => {
        const b = el("button", "", label); b.type = "button";
        b.addEventListener("click", () => $("sec-" + id).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
        $("tabs").append(b); return b;
    });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function spy() {
        let cur = 0;
        TABS.forEach(([id], i) => { if ($("sec-" + id).getBoundingClientRect().top < 170) cur = i; });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && window.scrollY > 0) cur = TABS.length - 1;
        tabs.forEach((t, i) => t.classList.toggle("on", i === cur));
    }
    window.addEventListener("scroll", spy, { passive: true }); spy();

    /* ---------- who is ordering: opens the menu ---------- */
    var known = false;
    const nameEl = $("name"), phoneEl = $("phone");
    function bad(field, msg) {
        if (field.classList.contains("field-bad")) return;
        const p = el("p", "field-err", msg); field.classList.add("field-bad"); field.after(p);
    }
    function askWho() {      // same rules as the original form
        const wrong = [];
        if (!/^[\u0590-\u05FF]+(?:\s+[\u0590-\u05FF]+)+\s*$/.test(nameEl.value)) wrong.push([nameEl, "צריך למלא שם ושם משפחה, בעברית"]);
        if (!/^[0-9]{10}$/.test(phoneEl.value)) wrong.push([phoneEl, "צריך למלא מספר נייד תקין"]);
        wrong.forEach((w) => bad(...w));
        if (wrong.length) { $("idCard").scrollIntoView({ block: "center" }); wrong[0][0].focus({ preventScroll: true }); return; }
        lock(true); document.activeElement.blur(); window.scrollTo(0, 0);
    }
    function lock(ok) {
        known = ok;
        $("order-page").classList.toggle("locked", !ok);
        $("idCard").hidden = ok; $("hello").hidden = !ok;
        $("helloText").textContent = "היי " + nameEl.value.trim().split(/\s+/)[0] + ", מה בא לך?";
        $("whoText").textContent = nameEl.value.trim() + " · " + phoneEl.value;
        $("cartBar").hidden = !ok || !cart.length;
    }
    $("idCard").addEventListener("submit", (e) => { e.preventDefault(); askWho(); });
    const again = () => { lock(false); window.scrollTo(0, 0); nameEl.focus({ preventScroll: true }); };
    $("helloEdit").addEventListener("click", again);
    $("whoEdit").addEventListener("click", () => { from = null; close(); setTimeout(again, 60); });
    lock(false);

    function shopState() {
        // במחשב של הבעלים (localhost) רואים את התפריט גם כשהדוכן סגור
        if (PREVIEW && $("closed-page").style.display === "block") {
            $("closed-page").style.display = "none"; $("order-page").style.display = "block"; return;
        }
        const open = $("order-page").style.display === "block", closed = $("closed-page").style.display === "block";
        $("status").hidden = !open && !closed;
        $("status").textContent = open ? "פתוח" : "סגור";
        $("status").classList.toggle("is-open", open);
        if (!open) { shutAll(); $("cartBar").hidden = true; }
        spy();
    }
    [$("order-page"), $("closed-page")].forEach((n) => new MutationObserver(shopState).observe(n, { attributes: true, attributeFilter: ["style"] }));

    /* ---------- sheets (the phone's Back button closes them) ---------- */
    let open = null, from = null;
    function show(sheet) {
        if (open) open.hidden = true; else { from = document.activeElement; history.pushState({ sheet: 1 }, ""); }
        $("toast").classList.remove("on");
        open = sheet; sheet.hidden = false; $("veil").hidden = false;
        document.body.classList.add("sheet-open");
        const s = sheet.querySelector(".sheet-scroll"); if (s) s.scrollTop = 0;
        const x = sheet.querySelector("[data-close]"); if (x) x.focus({ preventScroll: true });
    }
    function shutAll() {
        if (!open) return;
        open.hidden = true; open = null; $("veil").hidden = true;
        document.body.classList.remove("sheet-open");
        if (from && from.isConnected) from.focus({ preventScroll: true });
    }
    function close() { if (open) { if (history.state && history.state.sheet) history.back(); else shutAll(); } }
    window.addEventListener("popstate", shutAll);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    $("veil").addEventListener("click", close);
    document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });

    /* ---------- one dish ---------- */
    function openDish(d, editing) {
        const old = editing === undefined ? null : cart[editing];
        const o = old ? { ...old, top: old.top.filter((t) => TOPPINGS.includes(t)) } : { dish: d.value, top: [], side: "", drink: "", note: "" };
        const sel = { side: o.side ? [o.side] : [], drink: o.drink ? [o.drink] : [] };
        let sure = false;
        const sheet = $("dishSheet"); sheet.replaceChildren();
        const body = el("div", "sheet-scroll");

        const pic = el("div", "pic"), im = new Image(); im.alt = "";
        const layers = {};
        if (d.value === "חמגשית") {
            const box = el("div", "tray"); pic.classList.add("is-tray");
            im.src = `assets/tray/${meat === MEATS.pargit ? "pargit" : "beef"}.webp`;
            box.append(im);
            Object.entries(TRAY).forEach(([name, [file, left, top, width, flip]]) => {
                if (!TOPPINGS.includes(name)) return;
                const l = new Image(); l.alt = ""; l.src = `assets/tray/${file}.webp`; l.className = "tray-layer" + (file === "hot" ? " is-hot" : ["hummus", "tahini", "amba"].includes(file) ? " is-sauce" : "") + (flip ? " is-flip" : "");
                l.style.left = left + "%"; l.style.top = top + "%"; l.style.width = width + "%";
                layers[name] = l; box.append(l);
            });
            pic.append(box);
        } else { im.src = src(d.img); pic.append(im); }
        const x = el("button", "x", "✕"); x.type = "button"; x.dataset.close = ""; x.setAttribute("aria-label", "סגירה"); pic.append(x);
        const head = el("div", "dish-head"), h = el("h2", "", d.name); h.id = "dishTitle";
        head.append(h, el("b", "", "₪" + priceOf(G.dish, d.value)));
        const inner = el("div", "dish-body");
        inner.append(head, el("p", "dish-desc", d.desc()));

        const th = el("div", "ask"); const all = el("button", "all", "הכול, בלי חריף"); all.type = "button";
        th.append(el("h3", "", "מה לשים בפנים?"), all);
        const chips = el("div", "chips");
        const chipEls = TOPPINGS.map((t) => {
            const c = el("button", "chip", t); c.type = "button";
            c.addEventListener("click", () => { o.top = o.top.includes(t) ? o.top.filter((v) => v !== t) : [...o.top, t]; paint(); });
            chips.append(c); return c;
        });
        const mild = TOPPINGS.filter((t) => !HOT.includes(t));
        all.addEventListener("click", () => {
            const has = mild.every((t) => o.top.includes(t)), hot = o.top.filter((t) => HOT.includes(t));
            o.top = has ? hot : [...mild, ...hot]; paint();
        });
        // מה שנגמר נשאר ברשימה, מחוק, כדי שלא ייראה כאילו זה כל המבחר
        OUT.forEach((t) => { const c = el("button", "chip is-out", t); c.type = "button"; c.disabled = true; c.append(el("small", "", "נגמר")); chips.append(c); });
        inner.append(th);
        if (OUT.length > 3) inner.append(el("p", "out-note", "חלק מהסלטים נגמרו להיום, סליחה! מה שנשאר מחכה לכם."));
        inner.append(chips);

        const extras = [];
        const pick = (k, list) => live(list, G[k]).forEach((e) => {
            const b = el("button", "extra"); b.type = "button";
            const i = new Image(); i.src = src(e.img); i.alt = "";
            const s = el("span", "", e.name); s.append(el("b", "", "+₪" + priceOf(G[k], e.value)));
            b.append(i, s);
            b.disabled = soldOut(G[k], e.value) && !sel[k].includes(e.value);
            b.addEventListener("click", () => { sel[k] = sel[k].includes(e.value) ? [] : [e.value]; paint(); });
            extras.push([b, k, e.value]); return b;
        });
        pick("side", SIDES); pick("drink", DRINKS);
        const ex = el("div", "extras"); ex.append(...extras.map((e) => e[0]));
        const askEx = el("div", "ask"); askEx.append(el("h3", "", "משהו ליד?"));
        const note = el("input", "note"); note.type = "text"; note.maxLength = 60; note.placeholder = "הערה או שם למנה (לא חובה)"; note.value = o.note || "";
        note.setAttribute("aria-label", "הערה למנה");
        inner.append(askEx, ex, note);
        body.append(pic, inner);

        const foot = el("div", "sheet-foot");
        const go = el("button", "go"), goText = el("span"), goSum = el("span"); go.type = "button"; go.append(goText, goSum);
        foot.append(go);
        go.addEventListener("click", () => {
            if (!o.top.length && !sure) { sure = true; paint(true); return; }   // no toppings: ask once, in place
            o.note = note.value.replace(/[<>]/g, "").trim();
            o.side = sel.side[0] || ""; o.drink = sel.drink[0] || "";
            if (old) removeAt(editing);
            const ok = addOne(o, !!old);
            if (!ok && old) addOne(old, true);
            render();
            if (ok || old) { showCart(); $("cartList").lastElementChild.scrollIntoView({ block: "nearest" }); } else { close(); toast("אזל בינתיים, לא הוספנו"); }
        });

        // סלט שנבחר נוחת במגשית, רוטב נמרח, חריף נמזג. מה שהורידו עולה ונעלם. gap = ההפרש בין אחד לשני
        function fillTray(isOn, gap) {
            let wave = 0;
            Object.entries(layers).forEach(([name, l]) => {
                const on = isOn(name);
                if (on === l.classList.contains("on")) return;
                l.style.animationDelay = l.style.transitionDelay = wave++ * gap + "ms";
                l.classList.toggle("on", on);
                if (on && !calm) l.parentNode.animate([{ transform: "none" }, { transform: "translateY(3px) scale(.994)" }, { transform: "none" }], { duration: 200, delay: wave * gap + 190 });
            });
        }
        function paint(asking) {
            if (!asking) sure = false;
            chipEls.forEach((c, i) => { const on = o.top.includes(TOPPINGS[i]); c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
            fillTray((name) => o.top.includes(name), 90);
            all.classList.toggle("on", mild.every((t) => o.top.includes(t)));
            extras.forEach(([b, k, v]) => { const on = sel[k].includes(v); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
            goText.textContent = sure ? "רק בשר, בלי תוספות?" : old ? "שמירה" : "הוספה להזמנה";
            goSum.textContent = "₪" + ["side", "drink"].reduce((a, k) => a + sel[k].reduce((x, v) => x + priceOf(G[k], v), 0), priceOf(G.dish, o.dish));
        }
        // נכנסים עם מגשית מלאה, היא מתרוקנת, ואז הלקוח ממלא אותה. בעריכה או בלי אנימציות: ישר מה שנבחר
        if (!old && !calm) Object.entries(layers).forEach(([name, l]) => { if (!HOT.includes(name)) l.classList.add("on", "is-still"); });
        const full = Object.values(layers).some((l) => l.classList.contains("on"));
        if (full) {
            const real = fillTray;
            fillTray = () => {};      // עד שהיא מתרוקנת
            const empty = () => {
                if (fillTray === real) return;
                fillTray = real;
                Object.values(layers).forEach((l) => l.classList.remove("is-still"));
                fillTray((name) => o.top.includes(name), 60);
            };
            setTimeout(empty, 750);
            chips.addEventListener("pointerdown", empty, { once: true });   // מי שממהר לא מחכה
            all.addEventListener("pointerdown", empty, { once: true });
        }
        paint();
        sheet.append(body, foot);
        show(sheet);
    }

    /* ---------- cart ---------- */
    // קודם רק הסיכום ושני כפתורים, ואחרי "לתשלום" נפתחים המשלוח והתשלום
    function pay(on) { $("orderForm").hidden = !on; $("sendGo").hidden = !on; $("footList").hidden = on; $("sumRow").hidden = !on; }
    function showCart() { pay(false); render(); show($("cartSheet")); }
    const backToList = () => { pay(false); render(); cartNote.scrollIntoView({ block: "center" }); };
    $("toPay").addEventListener("click", () => { if (stuck()) { backToList(); return; } pay(true); $("orderForm").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); });
    const nameOf = (o) => (o.dish ? find(DISHES, o.dish) : o.side ? find(SIDES, o.side) : find(DRINKS, o.drink));
    function render() {
        const total = "₪" + $("overallPrice").textContent;
        $("cartBar").hidden = !known || !cart.length;
        marks.forEach((m) => m());
        $("cartCount").textContent = cart.length;
        $("cartTotal").textContent = $("sumTotal").textContent = $("sendTotal").textContent = $("payTotal").textContent = total;
        $("shipLine").hidden = !$("shipping").checked;
        cartNote.hidden = !stuck();
        const list = $("cartList"); list.replaceChildren();
        cart.forEach((o, i) => {
            const d = nameOf(o), r = el("div", "line"), im = new Image(); im.src = src(d.img); im.alt = "";
            const t = el("div", "line-text"); t.append(el("b", "", d.name));
            const extra = o.dish ? [["side", find(SIDES, o.side)], ["drink", find(DRINKS, o.drink)]].filter((e) => e[1]) : [];
            if (o.dish) t.append(el("p", "", o.top.length ? o.top.join(", ") : "רק בשר, בלי תוספות"));
            if (extra.length) {
                const w = el("div", "withs");
                extra.forEach(([k, e]) => {
                    const c = el("span", "with"), ci = new Image(); ci.src = src(e.img); ci.alt = "";
                    c.append(ci, el("span", "", "+ " + e.name), el("i", "", "₪" + priceOf(G[k], e.value))); w.append(c);
                });
                t.append(w);
            }
            if (o.note) t.append(el("p", "", "הערה: " + o.note));
            const acts = el("div", "acts");
            if (o.dish) { const e = el("button", "", "עריכה"); e.type = "button"; e.addEventListener("click", () => openDish(d, i)); acts.append(e); }
            const x = el("button", "", "הסרה"); x.type = "button";
            x.addEventListener("click", () => { removeAt(i); render(); if (!cart.length) close(); });
            acts.append(x); t.append(acts);
            r.append(im, t, el("span", "line-price", "₪" + o.price));
            list.append(r);
        });
    }
    $("cartBar").addEventListener("click", showCart);
    new MutationObserver(render).observe($("overallPrice"), { childList: true });
    $("orderForm").addEventListener("submit", (e) => e.preventDefault());

    $("sendGo").addEventListener("click", () => {
        if (stuck()) { backToList(); return; }
        // בלי כתובת (אם בחרו משלוח) או בלי שיטת תשלום לא שולחים. הבדיקה המקורית ב-hagalgal.js עדיין רצה אחריה
        const addr = $("addressTextBox"), payBox = $("paymentMethod"), wrong = [];
        if ($("shipping").checked && !addr.value.trim()) wrong.push([addr, "בחרתם משלוח, צריך למלא כתובת"]);
        if (!document.querySelector('input[name="paymentOption"]:checked')) wrong.push([payBox, "צריך לבחור איך משלמים"]);
        if (wrong.length) {
            wrong.forEach((w) => bad(...w));
            const first = wrong[0][0];
            if (first === addr) addr.focus({ preventScroll: true });
            first.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
            return;
        }
        if (PREVIEW) { toast("הכול תקין. זו תצוגה מקדימה, לא נשלח"); return; }
        // לחיצה כפולה: שהשנייה לא תיפול על "הזמנה חדשה" בעמוד האישור ותטען את הדף מחדש
        const done = $("preview-page");
        done.inert = true;
        setTimeout(() => { done.inert = false; }, 1000);
        const said = quietly(() => $("sendOrderBtn").click());
        setTimeout(() => {   // effects.js marks missing fields; anything else the site said is shown as is
            if ($("order-page").style.display === "none") { cart = []; $("cartBar").hidden = true; return; }
            if (said.length && !document.querySelector(".field-bad")) window.alert(said[0]);
        }, 30);
    });

    document.addEventListener("hagalgal:meat", meatChanged);
    meatChanged();

    let tt;
    function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); }
})();
