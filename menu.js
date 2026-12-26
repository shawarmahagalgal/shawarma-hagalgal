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
    const MEAT = "אנטריקוט";
    const DISHES = [
        { value: "טורטיות", name: "זוג טורטיות צרובות", desc: "4 חצאי טורטיות", img: "tortilla", tag: "חדש" },
        { value: "בפיתה",   name: "פיתה",    desc: MEAT + " מהגלגל, עם מה שתבחרו", img: "pita" },
        { value: "בלאפה",   name: "לאפה",    desc: "לאפה מפנקת, מלאה בבשר", img: "lafa" },
        { value: "חמגשית",  name: "חמגשית",  desc: MEAT + " וסלטים במגשית", img: "gahelet" }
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

    const $ = (id) => document.getElementById(id);
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const input = (group, value) => document.querySelector(`input[name="${group}"][value="${value}"]`);
    const priceOf = (group, value) => (value ? parseInt(input(group, value).dataset.price, 10) : 0);
    const src = (img) => `assets/menu/${img}.webp`;
    const G = { dish: "wrappingOption", side: "sideOption", drink: "drinkOption" };
    const TOPPINGS = [...document.querySelectorAll('input[name="options"]')].map((i) => i.value);
    const live = (list, g) => list.filter((d) => input(g, d.value));
    const find = (list, v) => list.find((d) => d.value === v);
    const soldOut = (g, v) => input(g, v).disabled;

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
    function addOne(o) {
        if ((o.dish && soldOut(G.dish, o.dish)) || (o.side && soldOut(G.side, o.side)) || (o.drink && soldOut(G.drink, o.drink))) return false;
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
    // "fresh" = נבחר בתפריט ועוד לא עבר לסיכום. עד אז הפלוס מוחלף ב"1" עם מינוס
    const marks = [];
    const freshOf = (k, v) => cart.reduce((a, o, i) => (o.fresh && (k === "dish" ? o.dish === v : !o.dish && o[k] === v) ? [...a, i] : a), []);
    function row(d, k, onAdd, onAgain) {
        const g = G[k], b = el("div", "item"), tap = el("button", "item-tap"); tap.type = "button";
        if (d.tag) tap.append(el("span", "tag", d.tag));
        tap.append(el("span", "item-name", d.name));
        if (d.desc) tap.append(el("span", "item-desc", d.desc));
        tap.append(el("span", "item-price", "₪" + priceOf(g, d.value)));
        const p = el("div", "item-pic"), i = new Image();
        i.src = src(d.img); i.alt = ""; i.loading = "lazy"; i.decoding = "async";
        const plus = el("span", "plus", "+"), pill = el("div", "pill"), n = el("b"), less = el("button", "", "−");
        less.type = "button"; less.setAttribute("aria-label", "הסרת " + d.name); pill.append(n, less);
        less.addEventListener("click", () => { const at = freshOf(k, d.value); if (at.length) { removeAt(at.pop()); render(); toast(d.name + " הוסר"); tap.focus({ preventScroll: true }); } });
        p.append(i, plus, pill);
        b.append(tap, p);
        tap.addEventListener("click", () => { if (!known) { askWho(); return; } const at = freshOf(k, d.value); if (at.length) onAgain(at[at.length - 1]); else onAdd(); });
        const mark = () => {
            const c = freshOf(k, d.value).length, off = soldOut(g, d.value) && !c;
            n.textContent = c; pill.hidden = !c; plus.hidden = !!c;
            b.classList.toggle("has", !!c); b.classList.toggle("off", off); tap.disabled = off;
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
    // צ׳יפס או פוטטוס, קולה או זירו: בחירה באחד מחליפה את השני. לשניהם: קודם הוספה לסיכום
    const quick = (k) => (d) => row(d, k,
        () => {
            const other = cart.findIndex((o) => o.fresh && !o.dish && o[k]);
            if (!addOne({ top: [], [k]: d.value, fresh: true })) return;
            if (other >= 0) removeAt(other);
            render(); toast(other >= 0 ? "הוחלף ל" + d.name : d.name + " נוסף");
        },
        () => toast("לעוד אחד: קודם הוספה לסיכום"));
    $("menu").append(
        section("dishes", "שווארמה", live(DISHES, G.dish).map((d) => row(d, "dish", () => openDish(d), (at) => openDish(d, at)))),
        section("sides", "מטוגנים", live(SIDES, G.side).map(quick("side"))),
        section("drinks", "שתייה", live(DRINKS, G.drink).map(quick("drink")))
    );
    $("today").textContent = "היום: גלגל " + MEAT;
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
        const o = old ? { ...old, top: [...old.top] } : { dish: d.value, top: [], side: "", drink: "", note: "", fresh: true };
        const sel = { side: o.side ? [o.side] : [], drink: o.drink ? [o.drink] : [] };
        let sure = false;
        const sheet = $("dishSheet"); sheet.replaceChildren();
        const body = el("div", "sheet-scroll");

        const pic = el("div", "pic"), im = new Image(); im.src = src(d.img); im.alt = ""; pic.append(im);
        const x = el("button", "x", "✕"); x.type = "button"; x.dataset.close = ""; x.setAttribute("aria-label", "סגירה"); pic.append(x);
        const head = el("div", "dish-head"), h = el("h2", "", d.name); h.id = "dishTitle";
        head.append(h, el("b", "", "₪" + priceOf(G.dish, d.value)));
        const inner = el("div", "dish-body");
        inner.append(head, el("p", "dish-desc", d.desc));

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
        inner.append(th, chips);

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
            const ok = addOne(o);
            if (!ok && old) addOne(old);
            render();
            if (old && !old.fresh) { show($("cartSheet")); return; }
            close();
            toast(ok ? d.name + (old ? " עודכנה" : " נוספה") : "אזל בינתיים, לא הוספנו");
        });

        function paint(asking) {
            if (!asking) sure = false;
            chipEls.forEach((c, i) => { const on = o.top.includes(TOPPINGS[i]); c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
            all.classList.toggle("on", mild.every((t) => o.top.includes(t)));
            extras.forEach(([b, k, v]) => { const on = sel[k].includes(v); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
            goText.textContent = sure ? "רק בשר, בלי תוספות?" : old ? "שמירה" : "הוספה";
            goSum.textContent = "₪" + ["side", "drink"].reduce((a, k) => a + sel[k].reduce((x, v) => x + priceOf(G[k], v), 0), priceOf(G.dish, o.dish));
        }
        paint();
        sheet.append(body, foot);
        show(sheet);
    }

    /* ---------- cart ---------- */
    const nameOf = (o) => (o.dish ? find(DISHES, o.dish) : o.side ? find(SIDES, o.side) : find(DRINKS, o.drink));
    function render() {
        const total = "₪" + $("overallPrice").textContent;
        $("cartBar").hidden = !known || !cart.length;
        marks.forEach((m) => m());
        $("cartGo").textContent = cart.some((o) => o.fresh) ? "הוספה לסיכום ההזמנה" : "לסיכום ההזמנה";
        $("cartCount").textContent = cart.length;
        $("cartTotal").textContent = $("sumTotal").textContent = $("sendTotal").textContent = total;
        $("shipLine").hidden = !$("shipping").checked;
        const list = $("cartList"); list.replaceChildren();
        cart.forEach((o, i) => {
            const d = nameOf(o), r = el("div", "line"), im = new Image(); im.src = src(d.img); im.alt = "";
            const t = el("div", "line-text"); t.append(el("b", "", d.name));
            const extra = o.dish ? [find(SIDES, o.side), find(DRINKS, o.drink)].filter(Boolean).map((e) => e.name) : [];
            if (o.dish) t.append(el("p", "", o.top.length ? o.top.join(", ") : "רק בשר, בלי תוספות"));
            if (extra.length) t.append(el("p", "", "ליד: " + extra.join(", ")));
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
    $("cartBar").addEventListener("click", () => { cart.forEach((o) => { o.fresh = false; }); render(); show($("cartSheet")); });
    new MutationObserver(render).observe($("overallPrice"), { childList: true });
    $("orderForm").addEventListener("submit", (e) => e.preventDefault());

    $("sendGo").addEventListener("click", () => {
        if (PREVIEW) { toast("תצוגה מקדימה, ההזמנה לא נשלחה"); return; }
        const said = quietly(() => $("sendOrderBtn").click());
        setTimeout(() => {   // effects.js marks missing fields; anything else the site said is shown as is
            if ($("order-page").style.display === "none") { cart = []; $("cartBar").hidden = true; return; }
            if (said.length && !document.querySelector(".field-bad")) window.alert(said[0]);
        }, 30);
    });

    let tt;
    function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); }
})();
