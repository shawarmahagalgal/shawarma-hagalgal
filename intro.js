/* =========================================================
   מסך כניסה "גלגל אנטריקוט" – סטייקים נופלים ואש.
   ויזואלי בלבד: לא נוגע בהזמנה, במחיר או ב-Firebase.
   ========================================================= */
(function () {
    "use strict";
    const intro = document.getElementById("entrecoteIntro");
    if (!intro) return;

    // a customer who already entered in this visit goes straight to the site
    let seen = false;
    try { seen = sessionStorage.getItem("entrecoteIntroSeen") === "1"; } catch (e) { /* storage blocked */ }
    if (seen) { intro.remove(); return; }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.classList.add("intro-open");

    const canvas = intro.querySelector(".intro-canvas");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, raf = 0, running = true, t0 = performance.now();

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = intro.clientWidth; h = intro.clientHeight;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* ---------- steak sprites (drawn once) ---------- */
    function rand(a, b) { return a + Math.random() * (b - a); }

    function makeSteak(R) {
        const c = document.createElement("canvas");
        const box = R * 3.4;
        const S = Math.ceil(box * dpr);
        c.width = c.height = S;
        const g = c.getContext("2d");
        g.scale(dpr, dpr);
        const cx = box / 2, cy = box / 2;
        const p1 = rand(0, 6.28), p2 = rand(0, 6.28), ax = rand(1.3, 1.5);

        // outline points (irregular, steak-like)
        const pts = [];
        for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const r = R * (1 + 0.12 * Math.sin(2 * a + p1) + 0.06 * Math.sin(3 * a + p2) + 0.03 * Math.sin(7 * a + p1));
            pts.push([cx + Math.cos(a) * r * ax, cy + Math.sin(a) * r]);
        }
        const path = new Path2D();
        pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
        path.closePath();

        // soft shadow
        g.save(); g.translate(R * 0.06, R * 0.12); g.fillStyle = "rgba(0,0,0,.5)"; g.fill(path); g.restore();

        g.save();
        g.clip(path);
        // seared crust
        const meat = g.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.15, cx, cy, R * 1.7);
        meat.addColorStop(0, "#8e3c1d");
        meat.addColorStop(0.5, "#6a2812");
        meat.addColorStop(1, "#3c1408");
        g.fillStyle = meat;
        g.fillRect(0, 0, box, box);

        // char spots
        for (let i = 0; i < 18; i++) {
            g.fillStyle = `rgba(25, 8, 3, ${rand(.15, .4)})`;
            g.beginPath(); g.ellipse(cx + rand(-R, R) * ax, cy + rand(-R, R), rand(2, R * .22), rand(2, R * .14), rand(0, 3), 0, 6.28); g.fill();
        }
        // fat cap on ONE edge only
        const start = (Math.random() * 72) | 0, len = 22 + ((Math.random() * 10) | 0);
        const fat = new Path2D();
        for (let k = 0; k <= len; k++) { const [x, y] = pts[(start + k) % 72]; k ? fat.lineTo(x, y) : fat.moveTo(x, y); }
        g.lineCap = "round"; g.lineJoin = "round";
        g.strokeStyle = "#c99b74"; g.lineWidth = R * 0.42; g.stroke(fat);
        g.strokeStyle = "#e8cfae"; g.lineWidth = R * 0.30; g.stroke(fat);
        g.strokeStyle = "rgba(120, 50, 20, .55)"; g.lineWidth = R * 0.10; g.stroke(fat);

        // marbling
        g.strokeStyle = "rgba(235, 190, 150, .28)";
        for (let i = 0; i < 7; i++) {
            g.lineWidth = rand(0.8, 2);
            g.beginPath();
            let x = cx + rand(-R, R) * ax, y = cy + rand(-R, R);
            g.moveTo(x, y);
            for (let k = 0; k < 3; k++) { x += rand(-R * .45, R * .45); y += rand(-R * .3, R * .3); g.quadraticCurveTo(x + rand(-6, 6), y + rand(-6, 6), x, y); }
            g.stroke();
        }
        // grill marks
        const ang = rand(-0.95, -0.55);
        for (let k = -3; k <= 3; k++) {
            const off = k * R * 0.36;
            const x0 = cx + Math.cos(ang) * -R * 2 + Math.sin(ang) * off, y0 = cy + Math.sin(ang) * -R * 2 - Math.cos(ang) * off;
            const x1 = cx + Math.cos(ang) * R * 2 + Math.sin(ang) * off, y1 = cy + Math.sin(ang) * R * 2 - Math.cos(ang) * off;
            g.strokeStyle = "rgba(20, 6, 2, .72)"; g.lineWidth = R * 0.11; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
            g.strokeStyle = "rgba(255, 170, 110, .10)"; g.lineWidth = R * 0.03; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke();
        }
        // juicy highlight + salt + pepper
        const hl = g.createRadialGradient(cx - R * 0.5, cy - R * 0.45, 0, cx - R * 0.5, cy - R * 0.45, R * 0.95);
        hl.addColorStop(0, "rgba(255,215,180,.30)"); hl.addColorStop(1, "rgba(255,215,180,0)");
        g.fillStyle = hl; g.fillRect(0, 0, box, box);
        for (let i = 0; i < 22; i++) {
            g.fillStyle = Math.random() < 0.6 ? "rgba(255,255,255,.75)" : "rgba(15,8,4,.8)";
            g.fillRect(cx + rand(-R, R) * ax, cy + rand(-R, R) * .9, rand(0.8, 2), rand(0.8, 2));
        }
        g.restore();
        // thin dark rim for definition
        g.strokeStyle = "rgba(20, 6, 2, .6)"; g.lineWidth = 1.2; g.stroke(path);
        return { c, size: box };
    }

    resize();
    const small = w < 600;
    const sprites = [];
    for (let i = 0; i < 6; i++) sprites.push({ near: makeSteak(small ? 40 : 54), far: makeSteak(small ? 24 : 32) });

    // real steak photo (assets/intro/steak.webp) – replaces the drawn steaks once it loads
    function photoSprite(img, width, opts) {
        const ratio = img.naturalHeight / img.naturalWidth;
        const pw = width, ph = width * ratio, box = Math.ceil(Math.hypot(pw, ph)) + 24;
        const c = document.createElement("canvas");
        c.width = c.height = Math.ceil(box * dpr);
        const g = c.getContext("2d");
        g.scale(dpr, dpr);
        g.translate(box / 2, box / 2);
        if (opts.flip) g.scale(-1, 1);
        g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 18; g.shadowOffsetY = 10;
        if (opts.filter) g.filter = opts.filter;
        g.drawImage(img, -pw / 2, -ph / 2, pw, ph);
        return { c, size: box };
    }
    const steakImg = new Image();
    steakImg.decoding = "async";
    steakImg.onload = () => {
        const nearW = small ? 175 : 240, farW = small ? 100 : 140;
        sprites.length = 0;
        for (const flip of [false, true]) {
            sprites.push({
                near: photoSprite(steakImg, nearW * (flip ? 0.92 : 1), { flip }),
                far: photoSprite(steakImg, farW, { flip, filter: "blur(1.6px) brightness(.62) saturate(.9)" })
            });
        }
        steaks.forEach((s) => { s.sp = sprites[(Math.random() * sprites.length) | 0][s.alpha < 1 ? "far" : "near"]; });
    };
    steakImg.src = "assets/intro/steak.webp";

    /* ---------- falling steaks ---------- */
    const steaks = [];
    const COUNT = small ? 9 : 15;
    function drop(s, initial) {
        const far = Math.random() < 0.45;
        s.sp = sprites[(Math.random() * sprites.length) | 0][far ? "far" : "near"];
        s.x = rand(-20, w + 20);
        s.y = initial ? rand(-h * 1.4, -s.sp.size) : rand(-h * 0.6, -s.sp.size);
        s.vy = far ? rand(1.1, 1.9) : rand(2.2, 3.4);
        s.vx = rand(-0.5, 0.5);
        s.rot = rand(0, 6.28);
        s.vr = rand(-0.025, 0.025);
        s.wob = rand(0, 6.28);
        s.alpha = far ? 0.9 : 1;
    }
    for (let i = 0; i < COUNT; i++) { const s = {}; drop(s, true); steaks.push(s); }

    /* ---------- fire + embers at the bottom ---------- */
    const embers = [];
    for (let i = 0; i < (small ? 30 : 55); i++) embers.push({ x: rand(0, w), y: rand(h * 0.6, h), v: rand(0.4, 1.4), r: rand(0.8, 2.4), life: rand(0, 1) });

    /* WebGL fire: noise-driven flames, rendered at reduced resolution */
    const glCanvas = intro.querySelector(".intro-fire");
    let gl = null, glProg = null, uRes = null, uT = null;
    if (glCanvas) {
        try { gl = glCanvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }); } catch (e) { gl = null; }
    }
    if (gl) {
        const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
        const fs = [
            "precision mediump float;uniform vec2 res;uniform float t;",
            "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
            "float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);",
            "return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}",
            "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
            "void main(){vec2 uv=gl_FragCoord.xy/res;float asp=res.x/res.y;",
            "vec2 q=vec2(uv.x*asp*2.2,uv.y*2.4);",
            "float d=fbm(q*1.6+vec2(0.,-t*.9));",                       // slow distortion field
            "vec2 w=q+vec2(d*.55-.27,0.);",
            "float n=fbm(w*vec2(1.9,.85)+vec2(0.,-t*2.1));",
            "float n2=fbm(w*vec2(4.2,2.6)+vec2(t*.4,-t*3.4));",
            "float f=(n*.8+n2*.42)-uv.y*1.8+.1;",
            "f=clamp(f*1.55,0.,1.);",
            "vec3 c=mix(vec3(.25,.02,0.),vec3(.85,.12,.01),smoothstep(.05,.35,f));",
            "c=mix(c,vec3(1.,.42,.04),smoothstep(.3,.6,f));",
            "c=mix(c,vec3(1.,.70,.22),smoothstep(.55,.86,f));",
            "c=mix(c,vec3(1.,.9,.62),smoothstep(.9,1.,f));",
            "float a=smoothstep(.02,.3,f)*(.55+.45*smoothstep(.0,.25,uv.y+.05));",
            "gl_FragColor=vec4(c*a,a);}"
        ].join("\n");
        const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
        const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
        if (v && f) {
            glProg = gl.createProgram(); gl.attachShader(glProg, v); gl.attachShader(glProg, f); gl.linkProgram(glProg);
            if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) glProg = null;
        }
        if (glProg) {
            gl.useProgram(glProg);
            const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(glProg, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            uRes = gl.getUniformLocation(glProg, "res"); uT = gl.getUniformLocation(glProg, "t");
        } else { gl = null; }
    }
    function glFire(time) {
        const scale = small ? 0.5 : 0.6;
        const cw = Math.max(1, Math.round(glCanvas.clientWidth * scale)), ch = Math.max(1, Math.round(glCanvas.clientHeight * scale));
        if (glCanvas.width !== cw || glCanvas.height !== ch) { glCanvas.width = cw; glCanvas.height = ch; }
        gl.viewport(0, 0, cw, ch);
        gl.uniform2f(uRes, cw, ch); gl.uniform1f(uT, time);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // the fire is drawn small and scaled up, which gives soft, glowing flames cheaply
    const fc = document.createElement("canvas");
    const fctx = fc.getContext("2d");
    function fire(time) {
        if (gl) { glFire(time); sparks(time); return; }
        const Q = 4;
        if (fc.width !== Math.ceil(w / Q) || fc.height !== Math.ceil(h / Q)) { fc.width = Math.ceil(w / Q); fc.height = Math.ceil(h / Q); }
        fctx.setTransform(1 / Q, 0, 0, 1 / Q, 0, 0);
        fctx.clearRect(0, 0, w, h);
        flames(fctx, time);
        ctx.save();
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(fc, 0, 0, fc.width, fc.height, 0, 0, w, h);
        ctx.restore();
        sparks(time);
    }
    function flames(ctx, time) {
        const base = h + 6;
        for (let layer = 0; layer < 3; layer++) {
            const height = [h * 0.2, h * 0.14, h * 0.08][layer];
            const col = [["rgba(255,70,20,.55)", "rgba(255,70,20,0)"], ["rgba(255,140,40,.7)", "rgba(255,140,40,0)"], ["rgba(255,220,120,.85)", "rgba(255,220,120,0)"]][layer];
            const grd = ctx.createLinearGradient(0, base - height * 1.6, 0, base);
            grd.addColorStop(0, col[1]); grd.addColorStop(1, col[0]);
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.moveTo(0, base);
            for (let x = 0; x <= w + 10; x += 10) {
                const n = Math.sin(x * 0.03 + time * (2.2 + layer)) * 0.5 + Math.sin(x * 0.071 - time * (3.1 + layer)) * 0.35 + Math.sin(x * 0.013 + time) * 0.4;
                ctx.lineTo(x, base - height * (1 + n * 0.75));
            }
            ctx.lineTo(w, base); ctx.closePath(); ctx.fill();
        }
    }
    function sparks(time) {
        ctx.globalCompositeOperation = "lighter";
        for (const e of embers) {
            e.y -= e.v; e.x += Math.sin(time * 2 + e.y * 0.02) * 0.4; e.life += 0.006;
            if (e.y < h * 0.35 || e.life > 1) { e.y = h + rand(0, 20); e.x = rand(0, w); e.life = 0; }
            const a = Math.sin(Math.PI * Math.min(e.life, 1)) * 0.9;
            ctx.fillStyle = `rgba(255, ${150 + (e.r * 30) | 0}, 60, ${a})`;
            ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.28); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
    }

    function frame(now) {
        if (!running) return;
        const time = (now - t0) / 1000;
        ctx.clearRect(0, 0, w, h);
        // far steaks first, then near ones
        for (const pass of ["far", "near"]) {
            for (const s of steaks) {
                if ((s.sp === undefined) || ((s.alpha < 1) !== (pass === "far"))) continue;
                s.wob += 0.02;
                s.y += s.vy; s.x += s.vx + Math.sin(s.wob) * 0.6; s.rot += s.vr;
                if (s.y > h + s.sp.size) drop(s, false);
                ctx.save();
                ctx.globalAlpha = s.alpha;
                ctx.translate(s.x, s.y); ctx.rotate(s.rot);
                ctx.drawImage(s.sp.c, -s.sp.size / 2, -s.sp.size / 2, s.sp.size, s.sp.size);
                ctx.restore();
            }
        }
        fire(time);
        raf = requestAnimationFrame(frame);
    }

    if (reduceMotion) {
        for (const s of steaks) s.y = rand(0, h);
        frame(performance.now()); running = false; cancelAnimationFrame(raf);
    } else {
        raf = requestAnimationFrame(frame);
    }
    window.addEventListener("resize", resize, { passive: true });

    /* ---------- enter the site ---------- */
    let closing = false;
    function enter() {
        if (closing) return;
        closing = true;
        try { sessionStorage.setItem("entrecoteIntroSeen", "1"); } catch (e) { /* ignore */ }
        // a last burst: steaks speed up as the curtain lifts
        steaks.forEach((s) => { s.vy *= 2.2; });
        intro.classList.add("is-leaving");
        document.body.classList.remove("intro-open");
        const done = () => { running = false; cancelAnimationFrame(raf); intro.remove(); };
        if (reduceMotion) done(); else setTimeout(done, 800);
    }
    const btn = document.getElementById("introGo");
    if (btn) {
        btn.addEventListener("click", enter);
        setTimeout(() => { try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 1900);
    }
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") enter(); });
})();
