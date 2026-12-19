/* =========================================================
   שווארמה הגלגל · Redesign 2026 – אפקטים ויזואליים בלבד
   הקובץ הזה לא משנה שום לוגיקה של הזמנה, מחיר, מלאי או Firebase.
   הוא רק: מנפיש, מציג את המחיר בפס התחתון, ולוחץ על הכפתורים הקיימים.
   ========================================================= */
(function () {
    "use strict";
    document.documentElement.classList.add("js");

    /* --- תצוגה מקדימה של כיווני עיצוב (זמני): ?theme=street / ?theme=luxe --- */
    const themeName = new URLSearchParams(location.search).get("theme");
    if (themeName === "street" || themeName === "luxe") {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "themes/theme-" + themeName + ".css";
        document.head.appendChild(link);
        if (themeName === "luxe") {
            const f = document.createElement("link");
            f.rel = "stylesheet";
            f.href = "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;700&display=swap";
            document.head.appendChild(f);
        }
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (id) => document.getElementById(id);

    /* ---------- menu photos: shown only when the file exists in assets/menu ---------- */
    const PHOTOS = {
        "בפיתה": "pita", "טורטיות": "tortilla", "בלאפה": "lafa", "חמגשית": "tray",
        "ציפס": "fries", "פוטטוס": "potatoes", "קולה": "cola", "זירו": "zero"
    };
    function usePhoto(el, name) {
        if (!el) return;
        const url = "assets/menu/" + name + ".webp";
        const img = new Image();
        img.onload = () => { el.style.setProperty("--photo", 'url("' + url + '")'); el.classList.add("has-photo"); };
        img.src = url;
    }
    document.querySelectorAll(".multi-color-radio-btn input[type=radio]").forEach((input) => {
        if (PHOTOS[input.value]) usePhoto(input.closest("label"), PHOTOS[input.value]);
    });
    usePhoto(document.querySelector("label:has(#ShawarmaCheckBox)"), "shawarma");
    usePhoto(document.querySelector(".hero"), "hero");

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
            if (num(price) > 0 && !addBtnVisible) next = "add";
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
                requestAnimationFrame(() => dock.classList.add("show"));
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
