// "בנו את האירוע שלכם": סצנה מאוירת שמשתנה לפי הבחירות, ובסוף הודעת וואטסאפ מוכנה.
{
const PHONE = '972555531775';
const TYPES = [['birthday','יום הולדת'],['army','מסיבת גיוס'],['mitzvah','בר או בת מצווה'],['company','אירוע חברה'],['other','משהו אחר']];
const MEATS = [['entrecote','אנטריקוט'],['veal','עגל'],['chicken','פרגית'],['tbd','נחליט יחד']];
const EXTRAS = [['salads','סלטים'],['fries','ציפס ופוטטו'],['falafel','פלאפל']];
const label = (list, id) => list.find(x => x[0] === id)[1];
const S = { step: 0, type: 'birthday', guests: 30, meat: 'entrecote', extras: new Set(['salads', 'fries']), date: '', noDate: false };

const root = document.getElementById('build'), stage = document.getElementById('stage'), panel = document.getElementById('panel');
let seed = 11; const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];

/* ---------- אנשים ---------- */
const SKIN = ['#f2c49b','#d99b6c','#b87848','#8a5533'], TOP = ['#fff1de','#eab765','#ff6a2b','#3f6b7d','#9c2f3a','#5d7f56','#f3b07a'], LEG = ['#2b3350','#40291d','#1d2233','#59452f'], HAIR = ['#24160f','#5a3218','#120d0b','#a8672c'];
const hair = [
  c => `<path d="M-10-73a10 10 0 0 1 20 0q-4-6-10-5t-10 5z" fill="${c}"/>`,
  c => `<path d="M-10-74a10 10 0 0 1 20 0l2 20q-5 3-5-3l-1-14q-6-4-12 0l-1 14q0 6-5 3z" fill="${c}"/>`,
  c => `<circle cy="-85" r="5" fill="${c}"/><path d="M-10-73a10 10 0 0 1 20 0q-10-7-20 0z" fill="${c}"/>`,
  c => `<path d="M-11-72q-4-14 11-13t11 13q-3-5-8-5t-14 5z" fill="${c}"/>`];
const person = (x, y, s, i) => {
  const sk = pick(SKIN), t = pick(TOP), l = pick(LEG), f = rnd() > .5 ? -1 : 1, up = i % 3 === 1;
  const arm = up ? `<path d="M10-56 19-70 16-84" class="arm" stroke="${sk}"/><path d="M12-88h9l-1.5 9h-6z" fill="#ffd27a"/>` : `<path d="M10-55 17-42 8-38" class="arm" stroke="${sk}"/><path d="M1-37a8 8 0 0 1 14-5z" fill="#f0cf98" stroke="#b9783a"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><g class="pp" style="--d:${(rnd() * -2).toFixed(2)}s;--t:${(1.5 + rnd()).toFixed(2)}s"><g class="bob"><path d="M-9-28h8l-.5 28h-6zM1-28h8l-1.5 28h-6z" fill="${l}"/><path d="M-10-55-15-38" class="arm" stroke="${sk}"/><path d="M-12-50q0-12 12-12t12 12l-1 26h-22z" fill="${t}"/><path d="M4-62q8 1 8 12l-1 26h-6z" fill="#000" opacity=".13"/><path d="M-3-66h6v6h-6z" fill="${sk}"/><circle cy="-73" r="9" fill="${sk}"/>${pick(hair)(pick(HAIR))}${arm}<path class="hat" d="M-7-80 0-99 7-80z" fill="${pick(['#ff6a2b','#eab765','#3f6b7d'])}"/></g></g></g>`;
};
const slots = { mid: [[40,292,1],[360,292,1],[12,296,1.04],[388,296,1.04],[-14,293,1],[414,293,1]], back: [[66,250,.72],[334,250,.72],[98,248,.7],[302,248,.7],[34,252,.74],[366,252,.74],[128,247,.69],[272,247,.69]], front: [[34,352,1.3],[366,352,1.3],[84,360,1.34],[316,360,1.34],[134,366,1.36],[266,366,1.36],[-4,360,1.34],[404,360,1.34],[182,372,1.36],[222,373,1.34]] };
const order = [], layer = { back: '', mid: '', front: '' };
for (const k of ['mid','back','front']) slots[k].forEach((p, i) => { order.push([k, i]); layer[k] += person(...p, i); });

/* ---------- תפאורה ---------- */
const bulbs = [];
const string = (x1, y1, x2, y2, dip, n) => { let b = ''; for (let i = 1; i < n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + dip) + t * t * y2; b += `<g class="bulb"><circle cx="${x}" cy="${y + 5}" r="11" fill="#ffc35a" opacity=".22"/><circle cx="${x}" cy="${y + 5}" r="3.6" fill="#ffe2a0"/></g>`; } return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + dip} ${x2} ${y2}" fill="none" stroke="#1a0e0a" stroke-width="1.5"/>${b}`; };
const balloon = (x, y, c, d) => `<g class="fl" style="--d:${d}s"><path d="M${x} ${y + 21}q-7 34 3 74" stroke="#fff1de" opacity=".5" fill="none"/><path d="M${x} ${y + 21}l-4 6h8z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="17" ry="21" fill="${c}"/><ellipse cx="${x - 6}" cy="${y - 8}" rx="4" ry="7" fill="#fff" opacity=".4" transform="rotate(20 ${x - 6} ${y - 8})"/></g>`;
const banner = (txt, c, ink) => `<g class="fl"><path d="M112 26 118 40M288 26 282 40" stroke="#fff1de" opacity=".6"/><path d="M104 36q96 18 192 0l-3 40q-93 17-186 0z" fill="${c}"/><text x="200" y="77" text-anchor="middle" font-family="Karantina,Rubik,sans-serif" font-weight="700" font-size="42" fill="${ink}">${txt}</text></g>`;
let flags = ''; for (let i = 0; i < 13; i++) { const x = 10 + i * 31.6, y = 30 + 26 * (1 - ((i - 6) / 6) ** 2); flags += `<path d="M${x - 11} ${y}h22l-11 21z" fill="${['#ff6a2b','#eab765','#fff1de','#3f6b7d'][i % 4]}"/>`; }
let stars = ''; for (let i = 0; i < 46; i++) stars += `<circle cx="${(rnd() * 400).toFixed(0)}" cy="${(rnd() * 150).toFixed(0)}" r="${(.5 + rnd()).toFixed(1)}" fill="#fff1de" opacity="${(.4 + rnd() * .6).toFixed(1)}"/>`;
let beams = ''; for (let i = 0; i < 7; i++) beams += `<path d="M200 58 ${-60 + i * 85} 300h42z" fill="${['#ff6a2b','#eab765','#7fb6c9'][i % 3]}" opacity=".13"/>`;
let grid = ''; for (let i = -2; i < 3; i++) grid += `<path d="M178 ${58 + i * 8}h44M${200 + i * 8} 36v44" stroke="#5a6b78" stroke-width=".8"/>`;
let sky = ''; [[8,70],[52,104],[88,62],[262,84],[304,112],[346,72]].forEach(([x, h], k) => { sky += `<rect x="${x}" y="${222 - h}" width="38" height="${h}" fill="#24151f"/>`; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 16 - 1; b++) if (rnd() > .35) sky += `<rect class="win" x="${x + 6 + a * 10}" y="${230 - h + b * 15}" width="5" height="7" fill="#ffcf7a"/>`; });
const decor = {
  birthday: `<path d="M0 26q200 58 400 0" fill="none" stroke="#fff1de" opacity=".6"/>${flags}${balloon(44,118,'#ff6a2b',0)}${balloon(76,98,'#eab765',-1)}${balloon(18,92,'#3f6b7d',-2)}${balloon(352,104,'#eab765',-.5)}${balloon(384,124,'#9c2f3a',-1.5)}`,
  army: banner('בהצלחה!', '#5d7f56', '#fff1de') + `<g transform="translate(40 96)" class="fl"><path d="M0 0v70" stroke="#e8dcc8" stroke-width="2.5"/><path d="M1 2q14-7 27 0t26 0v32q-13 7-26 0t-27 0z" fill="#fff1de"/><path d="M1 7q14-7 27 0t26 0M1 30q14-7 27 0t26 0" stroke="#3b6fb0" stroke-width="4" fill="none"/></g>`,
  mitzvah: `<g class="beams">${beams}</g><path d="M200 0v36" stroke="#e8dcc8"/><circle cx="200" cy="58" r="22" fill="#cfdbe2"/>${grid}<path d="M186 44a20 20 0 0 1 14-7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="200" cy="58" r="22" fill="none" stroke="#5a6b78"/>`,
  company: sky + banner('לחיים!', '#eab765', '#1b0f06'),
  other: [[60,64,'#ff6a2b'],[130,86,'#eab765'],[272,86,'#fff1de'],[342,62,'#ff6a2b']].map(([x, y, c], i) => `<g class="fl" style="--d:${-i}s"><path d="M${x} 0V${y - 20}" stroke="#1a0e0a"/><circle cx="${x}" cy="${y}" r="38" fill="${c}" opacity=".13"/><ellipse cx="${x}" cy="${y}" rx="23" ry="20" fill="${c}"/><path d="M${x - 9} ${y - 18}q-6 18 0 36M${x + 9} ${y - 18}q6 18 0 36" stroke="#000" opacity=".16" fill="none"/></g>`).join('')
};

/* ---------- הגלגל, המכונה והשולחן ---------- */
let bark = ''; for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) { const x = j * 22 + rnd() * 14, y = -112 + i * 4.3, w = 12 + rnd() * 18, c = pick(['var(--m1)','var(--m3)','var(--m3)','var(--m4)']); for (const o of [0, 154]) bark += `<path d="M${(x + o).toFixed(1)} ${y.toFixed(1)}q${(w / 2).toFixed(1)} ${(2 + rnd() * 4).toFixed(1)} ${w.toFixed(1)} 0" stroke="${c}" stroke-width="${(1.4 + rnd() * 1.8).toFixed(1)}" fill="none" stroke-linecap="round"/>`; }
const wheel = `<g transform="translate(200 240)"><rect x="-58" y="-154" width="17" height="156" rx="3" fill="#4d4a49"/><rect x="41" y="-154" width="17" height="156" rx="3" fill="#716c69"/>${[-132,-88,-44].map(y => `<g class="fire"><rect x="-55" y="${y}" width="11" height="37" rx="2" fill="#ff3d1c"/><rect x="44" y="${y}" width="11" height="37" rx="2" fill="#ff5a26"/></g>`).join('')}<rect x="-62" y="-1" width="124" height="9" rx="3" fill="#8a8480"/><path d="M0-154V0" stroke="#c9c4bf" stroke-width="4"/><rect x="-58" y="-158" width="116" height="8" rx="3" fill="#8a8480"/><g id="wheel"><ellipse cy="-1" rx="34" ry="5" fill="#2a1409"/><g clip-path="url(#wc)"><rect x="-40" y="-120" width="80" height="124" fill="var(--m2)"/><g class="spin">${bark}</g><rect x="-40" y="-120" width="80" height="124" fill="url(#ws)"/></g><path d="M-31-108q-3-12 10-11 8-7 19-3 11-6 19 2 15-1 14 12-31 9-62 0z" fill="#f3cf86"/></g></g>`;
const bowl = (x, y, w, c, food) => `<g transform="translate(${x} ${y})">${food}<path d="M${-w}-9H${w}Q${w - 3} 6 ${w * .5} 7H${-w * .5}Q${-w + 3} 6 ${-w}-9z" fill="${c}"/><path d="M${-w}-9H${w}" stroke="#fff" opacity=".55" stroke-width="2"/></g>`;
const bits = (w, cs, n) => { let s = `<path d="M${-w}-8q${w}-17 ${2 * w} 0z" fill="${cs[0]}"/>`; for (let i = 0; i < n; i++) s += `<rect x="${(-w + 3 + rnd() * (2 * w - 9)).toFixed(1)}" y="${(-14 + rnd() * 5).toFixed(1)}" width="4" height="4" rx="1" fill="${pick(cs)}"/>`; return s; };
let fries = ''; for (let i = 0; i < 15; i++) fries += `<rect x="${-14 + i * 1.9}" y="${-24 - rnd() * 7}" width="3.6" height="21" rx="1" fill="${pick(['#ffd25e','#f3b63c','#ffe08a'])}" transform="rotate(${-28 + i * 4} 0 0)"/>`;
let falafel = ''; [[-12,-11],[-4,-11],[4,-11],[12,-11],[-8,-17],[0,-18],[8,-17],[-4,-24],[4,-24]].forEach(([x, y]) => falafel += `<circle cx="${x}" cy="${y}" r="5.2" fill="#9a5a24"/><circle cx="${x - 1.5}" cy="${y - 1.7}" r="2.2" fill="#cf8a45"/>`);
const table = `<path d="M44 248H356L364 304H36z" fill="#fff1de"/><path d="M40 270H360M38 287H362" stroke="#eab765" stroke-width="3" opacity=".7"/><path d="M36 304${Array.from({ length: 12 }, () => 'q13.7 15 27.330 0').join('')}z" fill="#fff1de"/><rect x="38" y="243" width="324" height="8" rx="4" fill="#eab765"/>
<g class="ex" data-x="salads">${bowl(80,238,19,'#b9d4dc',bits(16,['#6fae4f','#e2513a','#8cc765','#e2513a'],16))}${bowl(122,238,18,'#b9d4dc',bits(16,['#8c3a92','#a955ae','#6d2a75'],14))}</g><g class="ex" data-x="falafel">${bowl(278,238,18,'#d9a463',falafel)}</g><g class="ex" data-x="fries">${bowl(321,238,18,'#c9c4bf',fries)}</g>`;
let conf = ''; for (let i = 0; i < 40; i++) conf += `<rect class="cf" x="${(rnd() * 400).toFixed(0)}" y="-12" width="5" height="9" rx="1" fill="${pick(['#ff6a2b','#eab765','#fff1de','#7fb6c9','#9c2f3a'])}" style="--x:${(rnd() * 70 - 35).toFixed(0)}px;--d:${(rnd() * .9).toFixed(2)}s;--t:${(1.8 + rnd() * 1.4).toFixed(2)}s"/>`;

stage.innerHTML = `<svg viewBox="0 0 400 350" preserveAspectRatio="xMidYMax meet" role="img" aria-label="איור של האירוע שלכם: גלגל שווארמה, בופה ואורחים. האיור משתנה לפי הבחירות.">
<defs><clipPath id="wc"><path d="M-33-114H33Q37-70 29-30L25 0H-25L-29-30Q-37-70-33-114z"/></clipPath>
<linearGradient id="ws"><stop stop-color="#000" stop-opacity=".62"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#ffb25a" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
${[['s0','#4a2347','#c4513a','#ffb45c'],['s1','#241737','#7a2f45','#e8783f'],['s2','#0d0d24','#2c1a38','#8c3d33'],['s3','#070814','#17132a','#4a2630']].map(([i, a, b, c]) => `<linearGradient id="${i}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".75" stop-color="${c}"/></linearGradient>`).join('')}
<radialGradient id="gl"><stop stop-color="#ff8a3c" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient></defs>
${[0,1,2,3].map(i => `<rect class="sky k${i}" x="-300" width="1000" height="350" fill="url(#s${i})"/>`).join('')}<g class="stars">${stars}</g>
<circle class="sun" cx="318" cy="150" r="30" fill="#ffd88a"/>
<path d="M-300 214Q-120 150 40 196T400 186 700 200V350H-300z" fill="#2a1320" opacity=".75"/>
<g class="lights">${string(-240,34,-20,70,50,8)}${string(420,70,640,34,50,8)}${string(-20,70,206,40,56,9)}${string(194,40,420,70,56,9)}</g>
${Object.entries(decor).map(([k, v]) => `<g class="dec" data-t="${k}">${v}</g>`).join('')}
<path d="M-300 218Q50 206 200 212T700 218V350H-300z" fill="#2f3a22"/><path d="M-300 262H700V350H-300z" fill="#26301c"/><ellipse cx="200" cy="250" rx="220" ry="74" fill="url(#gl)"/>
<g>${layer.back}</g><circle cx="200" cy="180" r="112" fill="url(#gl)" class="glow"/>${wheel}<g class="steam"><path d="M184 90q-12-16 0-30t0-30"/><path d="M204 84q-12-16 0-30t0-30"/><path d="M220 92q-12-16 0-30t0-30"/></g>${table}<g>${layer.mid}</g><g>${layer.front}</g><g class="conf">${conf}</g></svg><p id="sum" aria-live="polite"></p>`;

const people = { back: [], mid: [], front: [] };
const pp = [...stage.querySelectorAll('.pp')]; { let n = 0; for (const k of ['back','mid','front']) slots[k].forEach(() => people[k].push(pp[n++])); }
const crowd = order.map(([k, i]) => people[k][i]);
[...stage.querySelectorAll('.bulb')].forEach(b => bulbs.push(b));

/* ---------- השאלות ---------- */
const chips = (name, list, multi) => `<div class="chips" role="${multi ? 'group' : 'radiogroup'}" aria-label="${name}">${list.map(([id, t]) => `<button type="button" class="chip" data-k="${multi ? 'extra' : name}" data-v="${id}" ${multi ? 'aria-pressed' : 'role="radio" aria-checked'}="false">${t}</button>`).join('')}</div>`;
panel.innerHTML = `<div class="dots" id="dots">${[0,1,2,3].map(i => `<button type="button" data-go="${i}" aria-label="שלב ${i + 1} מתוך 4"><i></i></button>`).join('')}</div>
<div class="q" data-q="0"><h3 tabindex="-1">מה חוגגים?</h3>${chips('type', TYPES)}</div>
<div class="q" data-q="1"><h3 tabindex="-1">כמה תהיו?</h3><output id="gn" for="guests">30</output><input type="range" id="guests" min="20" max="120" step="5" value="30" aria-label="מספר אורחים"><div class="ends"><span>20</span><span>120 ומעלה</span></div></div>
<div class="q" data-q="2"><h3 tabindex="-1">מה על הגלגל?</h3>${chips('meat', MEATS)}<p class="sub">ומה לצד?</p>${chips('תוספות', EXTRAS, true)}</div>
<div class="q" data-q="3"><h3 tabindex="-1">מתי זה קורה?</h3><label class="date"><span>תאריך האירוע</span><input type="date" id="edate"></label><div class="chips"><button type="button" class="chip" id="nod" aria-pressed="false">עוד אין תאריך</button></div></div>
<div class="nav"><button type="button" class="btn call" id="prev">חזרה</button><button type="button" class="btn next" id="next">הלאה</button><a class="btn wa" id="send" target="_blank" rel="noopener">לקבל הצעת מחיר</a></div><p class="fine" id="fine">וואטסאפ ייפתח עם ההודעה מוכנה, ואתם שולחים.</p>`;
const $ = id => document.getElementById(id), wheelEl = $('wheel'), g = $('guests'), ed = $('edate');
const now = new Date(), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; ed.min = iso(now);
const many = () => S.guests >= 120 ? '120 ומעלה' : S.guests, heb = s => s.split('-').reverse().map(Number).join('.');

const draw = () => {
  root.dataset.type = S.type; root.dataset.meat = S.meat; root.dataset.step = S.step;
  const n = Math.round(4 + (S.guests - 20) / 100 * 20); crowd.forEach((p, i) => p.classList.toggle('in', i < n));
  const k = (S.guests - 20) / 100; wheelEl.style.transform = `scale(${.8 + k * .32},${.66 + k * .5})`;
  bulbs.forEach((b, i) => b.classList.toggle('lit', (i * 7 % 16) < 4 + S.step * 3 + k * 6));
  stage.querySelectorAll('.dec').forEach(d => d.classList.toggle('in', d.dataset.t === S.type));
  stage.querySelectorAll('.ex').forEach(d => d.classList.toggle('in', S.extras.has(d.dataset.x)));
  panel.querySelectorAll('.q').forEach((q, i) => { q.classList.toggle('on', i === S.step); q.inert = i !== S.step; });
  [...$('dots').children].forEach((b, i) => { b.classList.toggle('done', i <= S.step); b.toggleAttribute('aria-current', i === S.step); });
  panel.querySelectorAll('.chip[data-k]').forEach(c => { const on = c.dataset.k === 'extra' ? S.extras.has(c.dataset.v) : S[c.dataset.k] === c.dataset.v; c.setAttribute(c.dataset.k === 'extra' ? 'aria-pressed' : 'aria-checked', on); });
  $('nod').setAttribute('aria-pressed', S.noDate); $('gn').textContent = many(); g.style.setProperty('--f', k * 100 + '%');
  const last = S.step === 3; $('prev').hidden = !S.step; $('next').hidden = last; $('send').hidden = !last; $('fine').style.visibility = last ? '' : 'hidden';
  const parts = [label(TYPES, S.type)]; if (S.step > 0) parts.push(many() + ' אורחים'); if (S.step > 1 && S.meat !== 'tbd') parts.push(label(MEATS, S.meat)); if (last && S.date) parts.push(heb(S.date)); $('sum').textContent = parts.join(' · ');
  const ex = EXTRAS.filter(e => S.extras.has(e[0])).map(e => e[1]).join(', ');
  const msg = `היי רותם, אשמח להצעת מחיר לאירוע\n• אירוע: ${label(TYPES, S.type)}\n• אורחים: ${S.guests >= 120 ? many() : 'בערך ' + S.guests}\n• בשר: ${S.meat === 'tbd' ? 'עוד לא החלטנו' : label(MEATS, S.meat)}\n• לצד: ${ex || 'עוד לא החלטנו'}\n• תאריך: ${S.date ? heb(S.date) : 'עוד לא סגור'}`;
  $('send').href = `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
};
const go = (n, focus) => { S.step = Math.max(0, Math.min(3, n)); draw(); const box = panel.parentElement; if (innerWidth < 860 && panel.getBoundingClientRect().top < stage.getBoundingClientRect().bottom - 2) box.scrollIntoView({ block: 'start' }); if (focus) panel.querySelectorAll('.q h3')[S.step].focus({ preventScroll: true }); if (S.step === 3) { root.classList.remove('party'); void root.offsetWidth; root.classList.add('party'); } };
panel.addEventListener('click', e => {
  const c = e.target.closest('.chip[data-k]'), d = e.target.closest('[data-go]');
  if (d) return go(+d.dataset.go);
  if (!c) return; const { k, v } = c.dataset;
  if (k === 'extra') S.extras.has(v) ? S.extras.delete(v) : S.extras.add(v); else S[k] = v; draw();
});
g.addEventListener('input', () => { S.guests = +g.value; draw(); });
ed.addEventListener('change', () => { S.date = ed.value; S.noDate = false; draw(); });
$('nod').addEventListener('click', () => { S.noDate = !S.noDate; if (S.noDate) S.date = ed.value = ''; draw(); });
$('next').addEventListener('click', () => go(S.step + 1, true)); $('prev').addEventListener('click', () => go(S.step - 1, true));
root.hidden = false; draw();

/* אנימציות רצות רק כשהבמה על המסך, והבמה נפתחת תוך כדי גלילה */
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => root.classList.toggle('live', e.isIntersecting)).observe(stage); else root.classList.add('live');
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  let q = false; const open = () => { q = false; const r = stage.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * 1.02 - r.top) / (innerHeight * .62))); stage.style.setProperty('--o', (1 - p).toFixed(3)); };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(open); } }, { passive: true }); addEventListener('resize', open); open();
}
}
