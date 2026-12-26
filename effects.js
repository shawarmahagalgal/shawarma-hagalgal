/* =========================================================
   שווארמה הגלגל · Redesign 2026 – אפקטים ויזואליים בלבד
   הקובץ הזה לא משנה שום לוגיקה של הזמנה, מחיר, מלאי או Firebase.
   הוא רק: מנפיש, מציג את המחיר בפס התחתון, ולוחץ על הכפתורים הקיימים.
   ========================================================= */
(function () {
    "use strict";
    document.documentElement.classList.add("js");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (id) => document.getElementById(id);

    /* ---------- scroll reveal ---------- */
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        reveals.forEach((el) => io.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("in"));
    }

    /* ---------- customer details: what is still missing (read only, same rules as hagalgal.js) ---------- */
    const nameEl = $("name"), phoneEl = $("phone"), shipEl = $("shipping"), addrEl = $("addressTextBox"), payEl = $("paymentMethod");
    function missingDetails() {
        const out = [];
        if (!/^[\u0590-\u05FF]+(?:\s+[\u0590-\u05FF]+)+\s*$/.test(nameEl.value)) out.push([nameEl, "צריך למלא שם ושם משפחה, בעברית"]);
        if (!/^[0-9]{10}$/.test(phoneEl.value)) out.push([phoneEl, "צריך למלא מספר נייד, 10 ספרות"]);
        if (shipEl.checked && !addrEl.value) out.push([addrEl, "בחרתם משלוח, צריך למלא כתובת"]);
        if (!document.querySelector('input[name="paymentOption"]:checked')) out.push([payEl, "צריך לבחור איך משלמים"]);
        return out;
    }
    function goToField(el) {
        const step = el.closest(".step");
        step.classList.add("in");
        if (el !== payEl) el.focus({ preventScroll: true });
        step.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    function clearError(el) {
        el.classList.remove("field-bad");
        const n = el.nextElementSibling;
        if (n && n.classList.contains("field-err")) n.remove();
    }
    function showError(el, text) {
        clearError(el);
        el.classList.add("field-bad");
        const p = document.createElement("p");
        p.className = "field-err";
        p.textContent = text;
        el.after(p);
    }
    [nameEl, phoneEl, addrEl].forEach((el) => el.addEventListener("input", () => clearError(el)));
    payEl.addEventListener("change", () => clearError(payEl));
    shipEl.addEventListener("change", () => clearError(addrEl));

    /* send was refused: after the site's own message, mark every missing field and go to the first one */
    $("sendOrderBtn").addEventListener("click", () => setTimeout(() => {
        if ($("order-page").style.display === "none" || !parseInt($("overallPrice").textContent, 10)) return;
        const missing = missingDetails();
        missing.forEach(([el, text]) => showError(el, text));
        if (missing.length) goToField(missing[0][0]);
    }, 0));

    /* ---------- promo banner: ticks the existing tortilla option, then leads to the details first ---------- */
    const promo = $("tortillaPromo");
    const promoInput = document.querySelector('input[name="wrappingOption"][value="טורטיות"]');
    let promoPending = false; // the add-dish bar waits until the customer has reached the dish step
    if (promo && promoInput) {
        const cta = promo.querySelector(".promo-cta");
        const note = document.createElement("p");
        note.className = "promo-note";
        note.setAttribute("role", "status");
        const sync = () => {
            const on = promoInput.checked;
            promo.classList.toggle("is-on", on);
            cta.textContent = on ? "נבחר ✓" : "אני רוצה";
            if (!on) { note.remove(); promoPending = false; }
        };
        document.addEventListener("change", sync);
        new MutationObserver(sync).observe($("price"), { childList: true, characterData: true, subtree: true });

        promo.addEventListener("click", () => {
            if (promoInput.disabled) return;
            const main = $("ShawarmaCheckBox");
            const missing = missingDetails();
            if (!main.checked) main.click();                 // opens the dish list, as a customer tap would
            if (!promoInput.checked) promoInput.click();
            sync();
            promoPending = missing.length > 0;
            if (missing.length) {
                note.textContent = missing[0][0] === payEl
                    ? "הטורטיות נבחרו ✓ נשאר לבחור תשלום ותוספות"
                    : "הטורטיות נבחרו ✓ עכשיו ממלאים פרטים וממשיכים לתוספות";
                missing[0][0].closest(".step").querySelector(".step-head").after(note);
                goToField(missing[0][0]);
            } else {
                const card = promoInput.closest("label");
                card.closest(".step").classList.add("in");
                card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
                card.classList.remove("promo-hit"); void card.offsetWidth; card.classList.add("promo-hit");
            }
        });
        // sold out: no banner for something that cannot be ordered
        const stock = () => { promo.hidden = promoInput.disabled; };
        new MutationObserver(stock).observe(promoInput, { attributes: true, attributeFilter: ["disabled"] });
        stock();
    }

    /* ---------- embers in the hero ---------- */
    const canvas = document.querySelector(".embers");
    if (canvas && !reduceMotion) {
        const ctx = canvas.getContext("2d");
        let w = 0, h = 0, dpr = 1, running = false, raf = 0;
        const sparks = [];
        const COUNT = window.innerWidth < 600 ? 38 : 70;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.clientWidth; h = canvas.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        function spawn(s, initial) {
            s.x = Math.random() * w;
            s.y = initial ? Math.random() * h : h + 10;
            s.r = 0.6 + Math.random() * 2.2;
            s.vy = 0.25 + Math.random() * 0.9;
            s.vx = (Math.random() - 0.5) * 0.3;
            s.life = 0;
            s.max = 220 + Math.random() * 320;
            s.hue = 18 + Math.random() * 26;
            s.wob = Math.random() * Math.PI * 2;
        }
        for (let i = 0; i < COUNT; i++) { const s = {}; spawn(s, true); sparks.push(s); }

        function frame() {
            ctx.clearRect(0, 0, w, h);
            ctx.globalCompositeOperation = "lighter";
            for (const s of sparks) {
                s.life++;
                s.wob += 0.03;
                s.x += s.vx + Math.sin(s.wob) * 0.25;
                s.y -= s.vy;
                const t = s.life / s.max;
                const a = Math.max(0, Math.sin(Math.PI * Math.min(t, 1))) * 0.9;
                if (t >= 1 || s.y < -10) spawn(s, false);
                const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
                g.addColorStop(0, `hsla(${s.hue}, 100%, 70%, ${a})`);
                g.addColorStop(1, `hsla(${s.hue}, 100%, 50%, 0)`);
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
                ctx.fill();
            }
            raf = requestAnimationFrame(frame);
        }
        function start() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }
        function stop() { running = false; cancelAnimationFrame(raf); }

        resize();
        window.addEventListener("resize", resize, { passive: true });
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(canvas);
        } else { start(); }
        document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    }

    /* ---------- sticky order dock ---------- */
    const dock = $("dock");
    const dockBtn = $("dockBtn");
    const dockPrice = $("dockPrice");
    const dockLabel = $("dockLabel");
    const price = $("price");
    const overall = $("overallPrice");
    const review = $("orderReviewSection");
    const orderPage = $("order-page");
    const addBtn = $("addOrderBtn");
    let mode = "none";

    const isShown = (el) => el && el.style.display !== "none" && getComputedStyle(el).display !== "none";
    const num = (el) => parseInt((el && el.textContent) || "0", 10) || 0;

    function bump(el) {
        if (!el || reduceMotion) return;
        el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    }

    // hide the dock while the real "add" button is on screen (no double buttons)
    let addBtnVisible = false;
    if ("IntersectionObserver" in window && addBtn) {
        new IntersectionObserver(([e]) => { addBtnVisible = e.isIntersecting; updateDock(); })
            .observe(addBtn);
    }

    function updateDock() {
        if (!dock) return;
        let next = "none";
        if (isShown(orderPage)) {
            if (promoPending && $("orderOptions").getBoundingClientRect().top < window.innerHeight * 0.85) promoPending = false;
            if (num(price) > 0 && !addBtnVisible && !promoPending) next = "add";
            else if (num(price) === 0 && isShown(review) && review.getBoundingClientRect().top > window.innerHeight) next = "review";
        }
        if (next === "add") {
            dockLabel.textContent = "מחיר מנה";
            if (dockPrice.textContent !== String(num(price))) { dockPrice.textContent = num(price); bump(dockPrice); }
            dockBtn.textContent = "הוסף לסיכום";
        } else if (next === "review") {
            dockLabel.textContent = "סה״כ הזמנה";
            dockPrice.textContent = num(overall);
            dockBtn.textContent = "לסיכום ושליחה";
        }
        if (next !== mode) {
            mode = next;
            if (mode === "none") {
                dock.classList.remove("show");
                document.body.style.setProperty("--dock-h", "0px");
            } else {
                dock.hidden = false;
                requestAnimationFrame(() => { if (mode !== "none") dock.classList.add("show"); });
                document.body.style.setProperty("--dock-h", "84px");
            }
        }
    }

    if (dockBtn) {
        dockBtn.addEventListener("click", () => {
            if (mode === "add" && addBtn) {
                addBtn.click(); // the original button does all the work
            } else if (mode === "review" && review) {
                review.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            }
        });
    }

    if (price) {
        new MutationObserver(() => { bump(price); updateDock(); })
            .observe(price, { childList: true, characterData: true, subtree: true });
    }
    [orderPage, review, $("preview-page"), $("closed-page")].forEach((el) => {
        if (el) new MutationObserver(updateDock).observe(el, { attributes: true, attributeFilter: ["style"] });
    });
    if (overall) new MutationObserver(updateDock).observe(overall, { childList: true, characterData: true, subtree: true });
    window.addEventListener("scroll", () => { if (mode !== "add") updateDock(); }, { passive: true });

    /* after "add to summary": glide to the summary so the next step is obvious */
    if (addBtn && review) {
        addBtn.addEventListener("click", () => {
            setTimeout(() => {
                if (num(price) === 0 && isShown(review)) {
                    review.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
                }
            }, 60);
        });
    }

    /* ---------- celebration when the order is sent ---------- */
    const preview = $("preview-page");
    if (preview) {
        let celebrated = false;
        new MutationObserver(() => {
            if (!celebrated && isShown(preview)) {
                celebrated = true;
                // "pay with Bit" button – only when the customer chose Bit
                const bitBtn = $("bitPayBtn");
                const method = ($("paymentMethodPreview") || {}).textContent || "";
                if (bitBtn && method.trim().startsWith("Bit")) bitBtn.hidden = false;
                preview.scrollIntoView({ behavior: "auto", block: "start" });
                if (!reduceMotion && typeof window.confetti === "function") {
                    const colors = ["#e6b866", "#ffa043", "#ff6a2b", "#ffffff"];
                    window.confetti({ particleCount: 110, spread: 90, origin: { y: 0.35 }, colors, zIndex: 2000 });
                    setTimeout(() => window.confetti({ particleCount: 60, spread: 120, origin: { y: 0.3 }, colors, zIndex: 2000 }), 350);
                }
            }
        }).observe(preview, { attributes: true, attributeFilter: ["style"] });
    }
})();
