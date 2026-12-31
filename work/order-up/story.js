// You're at the counter. The words live in index.html, one .stop per scene; this file acts them out.
// A thing on stage has a pose per scene: [x, y, scale, opacity, rotation, extras], measured from the centre of a
// 1600 x 900 stage, or 400 x 800 on a phone. Scenes with no pose are off stage. Extras become CSS variables.
const story = document.querySelector("#story"), pin = story.querySelector(".pin"), root = document.documentElement;
const stops = [...story.querySelectorAll(".stop")], N = stops.length;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const A = "/assets/order-up/";

/* ---------- Props ---------- */
const img = (src, c = "") => `<img class="${c}" src="${src}" alt="" draggable="false">`;
const STEPS = stops.filter((s) => s.matches(".step")).map((s) => s.dataset.push);
const roll = (to, from) => `<span class="roll"><span>${to}</span><span>${from}</span></span>`;
const cross = '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>';
const first = `<div class="old"><header><i></i>First app</header><div class="void"><p class="r"><span>Order 2047</span><span>Counter 3</span></p><p class="r"><span>6 light bulbs</span><span>$300.00</span></p><p class="r t"><span>Total</span><span>$300.00</span></p></div><b class="stamp">Canceled</b></div>`;
const second = `<div class="old"><header><i></i>Second app</header><span class="none">No items</span><div class="has"><p class="r"><span>6 light bulbs</span><span>$300.00</span></p><p class="r cut"><span>1 damaged</span><span>−$10.00</span></p><p class="r t"><span>Total</span><span class="total">${roll("$290.00", "$300.00")}</span></p></div></div>`;
const slip = '<div class="paper"><div class="receipt slip"><p><span>Order 2047</span></p><p><span>6 light bulbs</span><span>$300.00</span></p><div class="bars"></div></div></div>';
const long = `<div class="paper"><div class="receipt long"><p class="top"><span>Order 2047</span><span>Counter 3</span></p><p class="top"><span>6 light bulbs</span><span>$300.00</span></p><ol>${STEPS.map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join("")}</ol><p class="tally"><span>New total</span><span>$290.00</span></p></div></div>`;
const night = (lit) => `<div class="lamp">${lit ? "<i></i>" : ""}${img(A + `night-${lit ? "on" : "off"}.webp`, lit ? "" : "off")}</div>`;
const line = (cost, dots) => `<div class="item">${img(A + "led-off.webp", "thumb")}<p><small>SKU #1001534130</small><b>Philips</b> Hue Smart Wireless Light Bulb</p><p>${cost}</p>${dots}</div>`;
const panel = `<div class="ui panel"><div><header><span>Order 2047</span><span>Total ${roll("$290.00", "$300.00")}</span></header>${line(`<b>$50.00</b> each<small>Qty ${roll("5", "6")}</small>`, '<button class="more" data-at="11" aria-label="Open the menu for the bulbs"></button>')}${line("<s>$50.00</s> <b>$40.00</b> each<em>$10.00 discount (Damaged)</em>", '<i class="more"></i>')}</div></div>`;
const cell = (label, to, from, say, play) => `<div>${label}${play ? `<button data-at="12" aria-label="${say}">${roll(to, from)}</button>` : `<span>${from}</span>`}</div>`;
const sheet = (play) => `<div class="ui sheet"><h4>Apply markdown</h4>${play ? `<span class="x">${cross}</span>` : `<button class="x" data-at="10" aria-label="Close the pop-up">${cross}</button>`}<div class="grid"><div>Reason for Markdown<span>6 - Damaged<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></div><div>Qty (of 6)<span>1</span></div>${cell("Percent off", "20%", "0%", "Take 20 percent off", play)}${cell("Dollars off", "$10.00", "$0.00", "Take 10 dollars off", play)}${cell("New price", "$40.00", "$50.00", "Set the price to 40 dollars", play)}</div><div class="foot"><span>Cancel</span>${play ? '<button data-at="13">Apply</button>' : "<span>Apply</span>"}</div></div>`;

/* ---------- Scenes ---------- */
const CREAM = "#faf7ee", PEACH = "#ffd6b8";
const HEAT = ["#fff3e8", "#ffe6d2", "#ffd3b2", "#ffbb8a", "#ff9f5e", "#ff8233", "#f96302"]; // each old step feels hotter than the last
const word = (y, w, x = 0, o = {}) => ({ y, w, x, ...o });
const step = (i) => ({ bg: HEAT[i], push: [[-420, 250], [0, 305]] });
const SCENES = [
  { bg: PEACH, d: word(-215, 1000), m: word(-205, 340), push: [[0, 25], [0, 0]] },
  ...HEAT.map((_, i) => step(i)),
  { bg: "#000000", d: word(110, 1300), m: word(75, 340), push: [[0, 330], [0, 262]] },
  { bg: CREAM, d: word(0, 590, -80, { left: 1, fs: 84 }), m: word(-245, 350) },
  { bg: CREAM, d: word(-290, 1100, 0, { fs: 74 }), m: word(-245, 350) },
  { bg: CREAM, d: word(-280, 1100, 0, { fs: 74 }), m: word(-250, 350) },
  { bg: CREAM, d: word(-280, 1100, 0, { fs: 74 }), m: word(-250, 350) },
  { bg: CREAM, d: word(-280, 1100, 0, { fs: 74 }), m: word(-250, 350) },
  { bg: CREAM, d: word(-280, 1000, 0, { fs: 74 }), m: word(-215, 356, 0, { fs: 36 }) },
  { bg: "#ffffff", d: word(-240, 1200), m: word(-235, 356) },
  { bg: PEACH, d: word(-215, 1250), m: word(-185, 352), push: [[0, 5], [0, 0]] },
];

/* ---------- Things ---------- */
const span = (a, b, pose) => Object.fromEntries(Array.from({ length: b - a + 1 }, (_, i) => [a + i, pose])); // hold a pose from scene a to b
const K = { k: 1 }, KD = { k: 1, d: 1 };
const THINGS = [
  { html: img("/assets/cards/hat.svg", "hat"), foot: 1, d: { 0: [0, -165, .8, 1], 1: [0, 500, .8, 1], 15: [0, 500, .9, 1], 16: [0, -175, .85, 1] }, m: { 0: [0, -80, .38, 1], 1: [0, 200, .38, 1], 15: [0, 200, .4, 1], 16: [0, -84, .4, 1] } },
  ...STEPS.map((_, i) => ({ html: `<div class="num">${i + 1}</div>`,
    d: { [i]: [-420, 900, .7, 0, 8], [i + 1]: [-420, -90, .72 + i * .11, 1], [i + 2]: [-420, -900, .9, 0, -6] },
    m: { [i]: [0, 800, .5, 0, 8], [i + 1]: [0, -235, .5 + i * .06, 1], [i + 2]: [0, -700, .7, 0, -6] } })),
  { html: slip, d: { 0: [330, 900, .92, 1], 1: [330, -50, .92, 1], ...span(2, 5, [330, 200, .92, 1]), 6: [330, 1000, .92, 1, 7] }, m: { 0: [0, 700, .46, 1], 1: [0, 30, .46, 1], ...span(2, 5, [0, 152, .46, 1]), 6: [0, 700, .46, 1, 7] } },
  { html: first, d: { 0: [330, 900, 1, 1], 1: [330, -30, 1, 1], 2: [330, -140, 1, 1], 3: [330, -140, 1, 1, 0, K], 4: [330, -900, 1, 1, -5, K] }, m: { 0: [0, 700, .52, 1], 1: [0, 40, .52, 1], 2: [0, -5, .52, 1], 3: [0, -5, .52, 1, 0, K], 4: [0, -700, .52, 1, -5, K] } },
  { html: second, d: { 3: [1500, -140, 1, 1], 4: [330, -140, 1, 1], 5: [330, -140, 1, 1], 6: [330, -30, 1, 1, 0, K], 7: [330, -30, 1, 1, 0, KD], 8: [330, -900, 1, 1, -5, KD] }, m: { 3: [500, -5, .52, 1], 4: [0, -5, .52, 1], 5: [0, -5, .52, 1], 6: [0, 40, .52, 1, 0, K], 7: [0, 40, .52, 1, 0, KD], 8: [0, -700, .52, 1, -5, KD] } },
  { html: '<div class="beam"></div>', d: { 3: [330, 235, 1, 0], 4: [330, 235, 1, 1], 5: [330, 345, 1, 0] }, m: { 3: [0, 170, .5, 0], 4: [0, 170, .5, 1], 5: [0, 225, .5, 0] } },
  ...Array.from({ length: 6 }, (_, i) => ({ html: night(i !== 3), d: { 7: [(i - 2.5) * 205, -1000, .33, 1], 8: [(i - 2.5) * 205, -205, .33, 1], 9: [(i - 2.5) * 205, -1000, .33, 1] }, m: { 7: [(i % 3 - 1) * 112, -900 + (i > 2) * 150, .2, 1], 8: [(i % 3 - 1) * 112, i > 2 ? -112 : -262, .2, 1], 9: [(i % 3 - 1) * 112, -900 + (i > 2) * 150, .2, 1] } })),
  { html: img(A + "sketch-l.webp", "shelf"), side: -1, d: { 8: [-260, 0, 1, 1], 9: [70, 0, 1, 1], ...span(10, 14, [-40, 0, 1, 1]), 15: [-300, 0, 1, 1] }, m: { 8: [-180, 235, .72, 1], 9: [-88, 235, .72, 1], ...span(10, 14, [-150, 60, .72, .6]), 15: [-220, 60, .72, .6] } },
  { html: img(A + "sketch-r.webp", "shelf"), side: 1, d: { 8: [260, 0, 1, 1], 9: [-60, 0, 1, 1], ...span(10, 14, [60, 0, 1, 1]), 15: [300, 0, 1, 1] }, m: { 8: [180, 235, .72, 1], 9: [72, 235, .72, 1], ...span(10, 14, [150, 60, .72, .6]), 15: [220, 60, .72, .6] } },
  { html: long, d: { 8: [-330, 1000, .58, 1, 4], 9: [-330, 0, .58, 1, -3], 10: [-330, -1000, .58, 1, -8] }, m: { 8: [0, 800, .31, 1, 6], 9: [0, 150, .31, 1, 3], 10: [0, -800, .31, 1, -6] } },
  { html: panel, d: { 9: [0, 800, 1, 1], 10: [0, 130, 1, 1], 11: [0, 130, 1, 1], 12: [-244, 110, .86, 1], 13: [-244, 110, .86, 1], 14: [0, 120, 1, 1, 0, K], 15: [0, 900, 1, 1, 0, K] }, m: { 9: [0, 700, 1, 1], 10: [0, 25, .97, 1], 11: [0, 25, .97, 1], 12: [0, -50, .97, 1], 13: [0, -50, .97, 1], 14: [0, 85, .97, 1, 0, K], 15: [0, 700, .97, 1, 0, K] } },
  { html: sheet(), d: { 9: [-60, 1000, 1, 1, 4], 10: [-60, 180, 1, 1, -1.5], 11: [-60, 1000, .9, 1, 9] }, m: { 9: [0, 800, .66, 1, 5], 10: [0, 75, .66, 1, -2], 11: [0, 800, .66, 1, 10] } },
  { html: sheet(1), d: { 11: [455, 120, .1, 0], 12: [459, 139, .86, 1], 13: [459, 139, .86, 1, 0, K], 14: [100, 230, .2, 0, 0, K] }, m: { 11: [150, 20, .1, 0], 12: [0, 200, .66, 1], 13: [0, 200, .66, 1, 0, K], 14: [60, 130, .15, 0, 0, K] } },
  ...Array.from({ length: 6 }, (_, i) => ({ html: `<div class="priced${i === 5 ? " one" : ""}">${img("/assets/bulb.webp")}${i === 5 ? roll("$40", "$50") : "$50"}</div>`, d: { 14: [(i - 2.5) * 226, 900, .84, 1], 15: [(i - 2.5) * 226, 150, .84, 1, 0, K], 16: [(i - 2.5) * 226, -900, .84, 1, 0, K] }, m: { 14: [(i % 3 - 1) * 116, 700 + (i > 2) * 150, .4, 1], 15: [(i % 3 - 1) * 116, i > 2 ? 235 : 80, .4, 1, 0, K], 16: [(i % 3 - 1) * 116, -800 + (i > 2) * 150, .4, 1, 0, K] } })),
];

/* ---------- The stage ---------- */
const mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const KEYS = ["x", "y", "s", "o", "r"], BASE = new Set(KEYS);
// Off stage, a thing waits unseen where it was last, or where it will first appear
function track(poses) {
  const extras = Object.assign({}, ...Object.values(poses).map((p) => p[5])), zero = Object.fromEntries(Object.keys(extras).map((k) => [k, 0]));
  const at = Array.from({ length: N }, (_, i) => poses[i] && { ...zero, ...Object.fromEntries(KEYS.map((k, j) => [k, poses[i][j] ?? 0])), ...poses[i][5] });
  let last = { ...at.find(Boolean), o: 0 };
  return at.map((p) => (p ? (last = p) : (last = { ...last, o: 0 })));
}
// Buttons speak for themselves; the rest of the picture is described by the words in the page
const quiet = (e) => { if (e.matches("button")) return; if (e.querySelector("button")) [...e.children].forEach(quiet); else e.ariaHidden = "true"; };
const element = (html) => { const e = document.createElement("div"); e.className = "el"; e.innerHTML = html; return e; };

let phone, k, W, foot, parts, words, unit, place = 0;
const next = document.createElement("button");
next.className = "next"; next.ariaLabel = "Next"; next.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 9.500 6 6 6-6"/></svg>';

function build() {
  pin.className = "pin" + (phone ? " phone" : ""); pin.replaceChildren(); unit = document.createElement("div"); unit.className = "unit"; pin.append(unit, next);
  parts = THINGS.map((t) => {
    const e = element(t.html); unit.append(e); quiet(e.firstElementChild);
    const buttons = [...e.querySelectorAll("button")].map((b) => { b.disabled = true; b.onclick = (ev) => press(ev, b); return b; });
    return { e, at: track(phone ? t.m : t.d), side: t.side || 0, foot: t.foot || 0, buttons };
  });
  words = SCENES.map((s, i) => {
    const out = [], w = phone ? s.m : s.d;
    if (w) {
      const e = element(`<div class="word${w.left ? " left" : ""}" aria-hidden="true" style="--w:${w.w}px${w.fs ? `;--fs:${w.fs}px` : ""}"><h2></h2><p></p></div>`), [h, p] = stops[i].children;
      e.querySelector("h2").innerHTML = h.innerHTML; e.querySelector("p").innerHTML = p.innerHTML;
      if (w.left) e.firstElementChild.style.transform = "translate(0,-50%)";
      unit.append(e); out.push({ e, x: w.x, y: w.y });
    }
    if (s.push) {
      const e = element(`<button class="push${s.bg === "#000000" ? " inv" : ""}"></button>`), b = e.firstElementChild, [x, y] = s.push[+phone];
      b.textContent = stops[i].dataset.push; b.onclick = (ev) => press(ev, b); unit.append(e); out.push({ e, x, y, b });
    }
    return out;
  });
}

function draw(p) {
  const i = Math.min(N - 1, Math.floor(p)), j = Math.min(N - 1, i + 1), f = p - i, now = Math.round(p), t = ease(clamp((f - .08) / .84));
  const a = rgb(SCENES[i].bg), b = rgb(SCENES[j].bg), c = a.map((v, q) => Math.round(mix(v, b[q], ease(clamp((f - .3) / .4)))));
  const on = (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 120 ? "#161617" : "#fff";
  pin.style.background = `rgb(${c})`; pin.style.color = on; pin.style.setProperty("--on", on);
  for (const q of parts) {
    const P = q.at[i], Q = q.at[j], y = q.e.style, v = {};
    for (const n in P) v[n] = mix(P[n], Q[n], t);
    v.o = P.o < Q.o ? mix(P.o, Q.o, clamp(t / .25)) : mix(P.o, Q.o, clamp((t - .75) / .25)); // solid while travelling
    y.visibility = v.o < .004 ? "hidden" : ""; if (y.visibility) continue;
    y.opacity = v.o; y.transform = `translate(${v.x + q.side * W / 2}px,${v.y + q.foot * foot}px) rotate(${v.r}deg) scale(${v.s})`;
    for (const n in v) if (!BASE.has(n)) y.setProperty("--" + n, v[n]);
    for (const b of q.buttons) { const live = now === +b.dataset.at; if (b.disabled === live) { b.disabled = !live; b.classList.toggle("live", live); } }
  }
  words.forEach((list, n) => { const d = p - n, o = clamp(1 - Math.abs(d) * 3.2); for (const w of list) {
    const y = w.e.style; y.visibility = o ? "" : "hidden"; y.opacity = o; y.transform = `translate(${w.x}px,${w.y - d * 90}px)`; if (w.b) w.b.disabled = n !== now; } });
  next.hidden = !!SCENES[now].push || [10, 11, 12, 13].includes(now);
}

/* ---------- Moving through it ---------- */
const page = () => stops[0].offsetHeight;
const top = () => story.offsetTop, here = () => (scrollY - top()) / page();
let raf = 0, moving = 0, target = 0;
function paint() { raf = 0; const p = Math.min(N - 1, Math.max(0, here())); place = Math.round(p); draw(calm.matches ? place : p); }
addEventListener("scroll", () => { raf ||= requestAnimationFrame(paint); }, { passive: true });
function stop() { cancelAnimationFrame(moving); moving = 0; root.classList.remove("moving"); }
function go(n, then) {
  stop(); target = Math.min(N, Math.max(0, n));
  const from = scrollY, to = top() + target * page(), t0 = performance.now(), ms = calm.matches ? 0 : target > 1 && target < 9 ? 620 : 1100;
  if (!ms) { scrollTo({ top: to, behavior: "instant" }); paint(); then?.(); return; }
  root.classList.add("moving"); // snapping would fight the animation
  const tick = (now) => { const t = clamp((now - t0) / ms); scrollTo({ top: mix(from, to, t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), behavior: "instant" }); if (t < 1) moving = requestAnimationFrame(tick); else { stop(); paint(); then?.(); } };
  moving = requestAnimationFrame(tick);
}
const step1 = (d) => (moving ? target : Math.round(here())) + d;
function press(ev, b) {
  if (moving) return;
  if (b.dataset.at === "12") parts.forEach((q) => q.buttons.forEach((c) => c.classList.toggle("chosen", c === b)));
  const byKey = ev.detail === 0; // someone on a keyboard keeps their place: focus moves to the next thing to press
  go(step1(1), () => byKey && [...pin.querySelectorAll("button:not(:disabled)")].find((c) => !c.hidden && getComputedStyle(c).visibility === "visible")?.focus({ preventScroll: true }));
}
next.onclick = (ev) => press(ev, next);
for (const e of ["wheel", "touchstart"]) addEventListener(e, () => moving && stop(), { passive: true });
addEventListener("keydown", (e) => {
  const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (!d || e.altKey || e.ctrlKey || e.metaKey || here() > N - .5 || (e.key === " " && e.target.closest("button, a"))) return;
  e.preventDefault(); go(step1(e.key === " " && e.shiftKey ? -1 : d));
});

function size() {
  const w = pin.clientWidth, h = page(), p = w / h < .85;
  k = p ? Math.min(w / 400, h / 800) : Math.min(w / 1600, h / 900); W = w / k; foot = (pin.clientHeight - h / 2) / k;
  if (p !== phone) { phone = p; build(); }
  unit.style.transform = `scale(${k})`;
}
let was = 0;
new ResizeObserver(() => { const h = page(), at = place, inside = was && here() < N - .5; size(); if (was && h !== was && inside) scrollTo({ top: top() + at * h, behavior: "instant" }); was = h; paint(); }).observe(pin);
size(); paint();
