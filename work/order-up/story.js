// A slideshow that turns with the scroll, the arrow keys or the buttons. The words live in index.html: every <p> is a
// panel, and every [data-b] in it is a beat. The reader turns the panels; each panel plays its own beats.
// This file acts them out. Every thing on stage has a pose per beat, [x, y, scale, opacity, rotation, extras], measured
// from the centre of a 1600 x 900 stage, or 400 x 800 on a phone. Extras become CSS variables.
const story = document.querySelector("#story"), pin = story.querySelector(".pin"), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const A = "/assets/order-up/", leaves = [...pin.querySelectorAll(".leaf")], START = {};
let N = 0;
for (const l of leaves) { START[l.id] = N; N += +l.dataset.beats; }
const b = (page, n = 0) => START[page] + n, size_ = (page) => +document.getElementById(page).dataset.beats;

/* ---------- Props ---------- */
const img = (src, c = "") => `<img class="${c}" src="${src}" alt="" draggable="false">`;
const roll = (to, from, c = "") => `<span class="roll ${c}"><span>${to}</span><span>${from}</span></span>`;
const cross = '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>';
const STEPS = ["Print the order", "Cancel it", "Switch apps", "Scan the receipt", "Build it all again", "Take $10 off", "Finish the sale"];
const receipt = `<div class="paper"><div class="long"><p><span>Order 2047</span></p><p><span>6 light bulbs</span><span>$300.00</span></p><ol>${STEPS.map((s, i) => `<li style="--i:${i}"><span>${i + 1}</span>${s}</li>`).join("")}</ol></div></div>`;
const ON = A + "led-on.webp", OFF = A + "led-dark.webp";
const line = (cost, dark) => `<div class="item">${img(dark ? OFF : ON, "thumb")}<p><small>SKU #1001534130</small><b>Philips</b> Hue Smart Wireless Light Bulb</p><p>${cost}</p><i class="more"></i></div>`;
// One copy of Order Up plays every scene it is in. Its variables: --k markdown applied, --h page cleared, --a all six marked down, --f room for the form
const app = `<div class="ui app"><header><b>Order 2047</b><span>Counter 3</span></header><div class="body"><div class="lines"><div class="rows">${line(`<span class="roll all"><span><s>$50.00</s> <b>$40.00</b><span class=each> each</span></span><span><b>$50.00</b> each</span></span><small>Qty ${roll("5", "6")}</small>`)}<div class="new">${line("<s>$50.00</s> <b>$40.00</b><span class=each> each</span><em>$10.00 discount (Damaged)</em>", 1)}</div></div><div class="add">Add an item</div></div><aside><h4>Order summary</h4><p class="sub"><span>6 items</span><span>$300.00</span></p><p class="cut"><span>Markdown</span><span>−$10.00</span></p><div class="room"></div><p class="sum-t"><span>Total</span><span class="tot"><span>$300.00</span><span>$290.00</span><span>$240.00</span></span></p><div class="place"><span>Place order</span><span>Order placed</span></div></aside></div></div>`;
const cell = (label, to, from, c) => `<div>${label}<span class="${c}">${roll(to, from)}</span></div>`;
const sheet = `<div class="ui sheet"><h4>Apply markdown</h4><span class="x">${cross}</span><div class="grid"><div>Reason for Markdown<span class="pick">${roll("6 - Damaged", "Choose a reason")}<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></div><div>Qty (of 6)<span>1</span></div>${cell("Percent off", "20%", "0%", "f-pct")}${cell("Dollars off", "$10.00", "$0.00", "f-off")}${cell("New price", "$40.00", "$50.00", "f-new")}</div><div class="foot"><span>Cancel</span><span class="apply">Apply</span></div></div>`;
const WIDE = { box: 296, plant: 275, drill: 264, lamp: 257 }, HIGH = { box: 218, plant: 323, drill: 290, lamp: 406 };
const good = (n, s = 1) => `<div class="good" style="width:${WIDE[n]}px">${s ? `<i class="${n}"></i>` : ""}<img src="${A + n}.webp" alt=""></div>`;
const price = (was, now) => `<div class="price"><s>${was}</s><b>${now}</b></div>`;
const limit = '<div class="limit"><b class="amt"></b><div class="say"><span></span><b></b></div><div class="dial"><i></i><u></u><small>$50</small></div></div>';
const strip = (t, n) => `<div class="strip${n ? " old" : ""}"><b>${t}</b><div>${(n ? STEPS : ["", "", ""]).map((q) => `<span>${q}</span>`).join("")}</div></div>`;

/* ---------- Poses ---------- */
const IN = { k: 1 };
// run(from, to, pose): the same pose for a run of beats. show(): comes up from below, leaves above, or the other way round.
const run = (from, to, pose) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, [...pose]]));
const moved = ([x, y, s, , r, e], dx, dy, dr = 0) => [x + dx, y + dy, s, 1, (r || 0) + dr, dy ? { ...e, q: Math.sign(dy) } : e]; // q: further off on a tall screen
const show = (page, pose, { dx = 0, dy = 690, ox = 0, oy = -1000, from = 0, to = size_(page) - 1, turn = 0 } = {}) => ({ [b(page, from) - 1]: moved(pose, dx, dy, turn), ...run(b(page, from), b(page, to), pose), [b(page, to) + 1]: moved(pose, ox, oy, -turn) });
const both = (d, m, page, o = {}) => ({ d: show(page, d, o), m: show(page, m, { ...o, ...Object.fromEntries(["dx", "dy"].filter((n) => n in o).map((n) => [n, o[n] * .84])) }) });
const dress = (o, page, ex) => { for (const [n, e] of Object.entries(ex)) if (o[b(page, +n)]) o[b(page, +n)][5] = { ...o[b(page, +n)][5], ...e }; return o; };

const FLOOR = 262, LOW = [66, 318]; // where things stand: one long line, or two short ones on a phone
const stand = (n, x, s, y) => [x, y - HIGH[n] * s / 2, s, 1, 0];
const PLACES = [["box", -452, -88, 0, .54, "$30", "$24"], ["plant", -130, 88, 0, .5, "$20", "$16"], ["drill", 175, -88, 1, .5, "$90", "$72"], ["lamp", 471, 88, 1, .43, "$60", "$48"]];
const SLIDE = { dx: 0, dy: -1000, ox: -1700, oy: 0 }, mSlide = { dx: 0, dy: -1050, ox: -460, oy: 0 };
const SIX = [0, 1, 2, 4, 5, 3];
// The bulbs stand in a row; on the split page the damaged one steps away from the rest
const bulbAt = (i) => {
  const d = [(i - 2.5) * 204, FLOOR - 150, 1, 1], m = [(i % 3 - 1) * 112, LOW[1] - 74 - (i < 3 ? 176 : 0), .46, 1];
  const go = (p, dx, dy) => moved(p, dx, dy);
  const t = (q, p, far, side) => ({ [b("bulbs") - 1]: go(p, side, 0), [b("bulbs")]: p, [b("bulbs") + 1]: go(p, 0, far), [b("split") - 1]: go(p, 0, 560), [b("split")]: p, [b("split", 1)]: q, [b("split", 2)]: go(q, 0, -900) });
  const near = i === 3 ? [FAR_X, d[1], 1, 1] : [-510 + (i > 3 ? i - 1 : i) * 178, d[1], 1, 1];
  const mn = i === 3 ? [112, LOW[1] - 74, .46, 1] : i === 5 ? [0, LOW[1] - 74, .46, 1] : i === 4 ? [-112, LOW[1] - 74, .46, 1] : m;
  return { d: t(near, d, 800, 1700), m: t(mn, m, 700, 460) };
};
const FAR_X = 510;
// Twelve stores, twelve receipts
const UPS = [0, 90, 30, 120, 60, 10, 105, 45, 130, 20, 80, 40], TILT = [-3, 2, -1, 3, -2, 1, -2, 3, 0, -3, 2, -1];
const crowd = UPS.map((u, i) => ({ i, d: [(i - 5.5) * 150, 410 - u, .5, 1, TILT[i]], m: [(i - 5.5) * 36, 300 - u / 2, .3, 1, TILT[i]] }));
const feed = (x, s, base) => Object.fromEntries([[b("steps") - 1, [x, base + 560 * s, s, 1, 0, { n: 1 }]], ...Array.from({ length: 8 }, (_, n) => [b("steps", n), [x, base - (182 + Math.min(n + 1, 7) * 84 + (n === 7 && base > 400 ? 46 : 0)) * s + 448 * s, s, 1, 0, { n: Math.min(n + 1, 7) }]])]);

const side = (s) => ({ html: img(A + `sketch-${s < 0 ? "l" : "r"}.webp`, "shelf"), side: s,
  d: { [b("cover")]: [s < 0 ? 185 : -150, 30, 1, 1], [b("dings")]: [s * 420, 30, 1, 1], [b("stores", 1)]: [s * 420, 30, 1, 1], [b("home")]: [s < 0 ? 185 : -150, 30, 1, 1] },
  m: { [b("cover")]: [s * 112, 30, .8, 1], [b("dings")]: [s * 330, 30, .8, 1], [b("stores", 1)]: [s * 330, 30, .8, 1], [b("home")]: [s * 112, 30, .8, 1] } });

const APP = { d: [0, 120, 1, 1], m: [0, 80, 1, 1] };
const appAt = (q) => { const p = APP[q], o = q === "d" ? {} : { dy: 580, oy: -900 }; return { [b("popup") - 1]: moved(p, 0, o.dy || 690), ...run(b("popup"), b("popup", 3), p), ...dress(run(b("spots"), b("spots", 2), p), "spots", { 0: { h: 1 }, 1: { a: 1, f: 1 } }), [b("split")]: moved(p, 0, o.oy || -1000), ...dress(show("three", p, o), "three", { 4: IN, 5: IN, 6: IN }) }; };
// The form goes wherever the story takes it. --k filled in, --p reason picked, --z see-through, --c pointer, --e no shadow
const FULL = { k: 1, p: 1 };
const formAt = (q) => {
  const D = q === "d", far = D ? 690 : 580, over = D ? [-262, 148, 1, 1, 0] : [0, 128, .58, 1, 0], page = D ? [0, 160, .97, 1, 0] : [0, 104, .58, 1, 0];
  const total = D ? [402, 78, .5, 1, 0] : [0, 68, .535, 1, 0], by = D ? [-30, 256, .84, 1, 0] : [0, 222, .565, 1, 0], shut = D ? [164, 36, .1, 0, 0] : [140, 57, .1, 0, 0];
  return { [b("popup") - 1]: moved(over, 0, far), [b("popup")]: [...over, FULL], [b("popup", 1)]: [...over, { ...FULL, z: 1 }], [b("popup", 2)]: [over[0], over[1] + far, over[2], 1, 5, FULL], [b("popup", 3)]: over,
    [b("spots")]: [...page, { e: 1 }], [b("spots", 1)]: [...total, { ...FULL, e: 1 }], [b("spots", 2)]: [...by, { ...FULL, c: 1 }], [b("split")]: moved(by, 0, D ? -1000 : -900),
    [b("three")]: shut, [b("three", 1)]: [...by, { c: 1 }], [b("three", 2)]: [...by, { c: 1, p: 1 }], [b("three", 3)]: [...by, { ...FULL, c: 1 }], [b("three", 4)]: [...shut, FULL] };
};
// What had been typed drops out of the form
const LOST = [["6 - Damaged", -150, -66, -9], ["20%", -194, 34, 14], ["$10.00", 0, 34, -12], ["$40.00", 192, 34, 9]];
const fall = (q, [, x, y, r]) => { const D = q === "d", s = D ? [-262, 148, 1] : [0, 128, .58], h = [s[0] + x * s[2], s[1] + y * s[2], s[2]]; return { [b("popup", 2)]: [h[0], h[1] + 950, h[2], 0], [b("popup", 3)]: [h[0] + r * 4 * s[2], h[1] + 900, h[2], 1, r * 5] }; };

const BIN = { d: [[-302, 158, .95], [304, 158, .95]], m: [[-88, 186, .275], [88, 186, .275]] };
const bins = (front) => [0, 1].map((i) => ({ html: img(A + `bin${i ? "" : "-plain"}${front ? "-front" : ""}.webp`, "bin"), ...both([...BIN.d[i], 1], [...BIN.m[i], 1], "word") }));
const inBin = (n, x, y, s, r) => { const P = (q, i) => [BIN[q][i][0] + x * BIN[q][i][2], BIN[q][i][1] + y * BIN[q][i][2], s * BIN[q][i][2], 1, r], f = (q, far) => ({ [b("word") - 1]: moved(P(q, 0), 0, far), [b("word")]: P(q, 0), [b("word", 1)]: P(q, 1), [b("word", 2)]: moved(P(q, 1), 0, -900) }); return { html: good(n, 0), d: f("d", 690), m: f("m", 690 * .84), hop: [330, 130], over: "word" }; };
const gauge = (p, o) => dress({ ...show("rule", p, o), [b("rule") - 1]: [...moved(p, 0, 690).slice(0, 5), { v: 60, q: 1 }] }, "rule", { 0: { v: 60 }, 1: { v: 45 }, 2: { v: 45 } });
const tag = (t, x, mx) => ({ say: 1, html: `<div class="under">${t}</div>`, dip: 1, d: { [b("split", 1)]: [x, FLOOR + 50, 1, 1] }, m: { [b("split", 1)]: [mx, LOW[1] + 32, .56, 1] } });

const THINGS = [
  side(-1), side(1),
  ...PLACES.map(([n, x, mx, row, ms], i) => ({ html: good(n), lag: i * .25, d: show("dings", stand(n, x, 1, FLOOR), { ...SLIDE, turn: i % 2 ? 10 : -10 }), m: show("dings", stand(n, mx, ms, LOW[row]), { ...mSlide, turn: i % 2 ? 10 : -10 }) })),
  ...PLACES.map(([, x, mx, row, , was, now], i) => { const f = (p, o) => dress(show("dings", p, o), "dings", { 1: IN, 2: IN }); return { html: price(was, now), lag: i * .25, d: f([x, FLOOR + 62, 1, 1], { dy: 400, ox: -1700, oy: 0 }), m: f([mx, LOW[row] + 32, .58, 1], { dy: 400, ox: -460, oy: 0 }) }; }),
  ...SIX.map((i) => ({ html: `<div class="led${i === 3 ? " dark" : ""}"><i></i>${img(i === 3 ? OFF : ON)}</div>`, lag: i * .1, hop: i === 3 && [130, 60], over: "split", ...bulbAt(i) })),
  tag("5 × $50", -154, -70), tag("1 × $40", FAR_X, 112),
  ...crowd.map(({ i, d, m }) => ({ html: receipt, foot: 1, lag: (i * 5 % 12) * .05, ...(() => { const f = (p, q, o) => { const s = show("twelve", p, o); s[b("twelve", 1)][1] += q; s[b("twelve", 1)][4] *= 3; return s; }; return { d: f(d, 120, { dy: 800, oy: 800 }), m: f(m, 80, { dy: 700, oy: 700 }) }; })() })),
  { html: receipt, foot: 1, clear: 1, d: { ...feed(360, .84, 450), [b("twelve")]: [360, 1150, .84, 1, 4, { n: 7 }] }, m: { ...feed(0, .55, 342), [b("twelve")]: [0, 800, .55, 1, 4, { n: 7 }] } },
  { html: app, app: 1, d: appAt("d"), m: appAt("m") },
  { html: sheet, d: formAt("d"), m: formAt("m") },
  ...LOST.map((l) => ({ html: `<div class="ui scrap">${l[0]}</div>`, lag: Math.abs(l[3]) * .02, d: fall("d", l), m: fall("m", l) })),
  ...bins(0), inBin("lamp", 78, -112, .64, 8), inBin("plant", -58, -84, .7, -6), inBin("box", 10, -10, .84, -9), ...bins(1),
  ...["Keeping customers happy", "Damaged items"].map((t, i) => ({ say: 1, html: `<div class="under">${t}</div>`, ...both([BIN.d[i][0] + 24, 416, .82, 1], [BIN.m[i][0] + 4, 276, .42, 1], "word") })),
  { html: limit, d: gauge([0, 158, 1, 1]), m: gauge([0, 130, 1, 1]) },
  { say: 1, html: strip("4 minutes", 1), ...both([0, 10, 1, 1], [0, -10, 1, 1], "pilot") }, { say: 1, html: strip("1 minute"), lag: .3, ...both([0, 250, 1, 1], [0, 170, 1, 1], "pilot") },
  { html: "<canvas></canvas>", dots: 1, d: run(b("stores"), b("stores", 1), [0, 0, 1, 1]), m: run(b("stores"), b("stores", 1), [0, 0, 1, 1]) },
  { html: '<div class="tip"></div>', tip: 1, d: {}, m: {} },
];
// Where the words sit on each page: [left, top, width], from the centre
const M = -600, L = [M, -374, 1150], WORDS = { cover: 0, home: 0, dings: [M, -374, 1100], bulbs: L, steps: [M, -374, 540], twelve: L, popup: L, spots: L, three: L, split: L, word: L, rule: L, pilot: L, stores: L };
const PAPER = [251, 248, 240], HOT = [249, 99, 2];

/* ---------- The stage ---------- */
const mix = (x, y, t) => x + (y - x) * t, clamp = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t);
const KEYS = ["x", "y", "s", "o", "r"], BASE = new Set(KEYS);
// Off stage, a thing waits unseen where it was last, or where it will first appear
function track(poses) {
  const extras = Object.assign({}, ...Object.values(poses).map((p) => p[5])), zero = Object.fromEntries(Object.keys(extras).map((n) => [n, n === "v" ? extras[n] : 0]));
  const at = Array.from({ length: N + 1 }, (_, i) => poses[i] && { ...zero, ...Object.fromEntries(KEYS.map((n, j) => [n, poses[i][j] ?? 0])), ...poses[i][5] });
  let last = { ...at.find(Boolean), o: 0, idle: true };
  return at.map((p) => (p ? (last = p) : (last = { ...last, o: 0, idle: true })));
}
const element = (html) => { const e = document.createElement("div"); e.className = "el"; e.innerHTML = html; return e; };
const unit = document.createElement("div"); unit.className = "unit"; pin.prepend(unit);
let phone, k, W, H, parts, words;

// The cursor rests on whatever gets pressed next
function aim(part, target) {
  const o = part.e.getBoundingClientRect(), r = part.e.querySelector(target).getBoundingClientRect();
  return [(r.left + r.width / 2 - o.left) / k, (r.top + r.height / 2 - o.top) / k];
}
function build() {
  pin.classList.toggle("phone", phone); unit.replaceChildren();
  parts = THINGS.map((t) => { const e = element(t.html); if (!t.say) e.ariaHidden = "true"; if (t.won) e.firstElementChild.classList.add("won"); unit.append(e); return { ...t, e, at: track(phone ? t.m : t.d) }; });
  unit.style.transform = `scale(${k})`;
  const tip = parts.find((q) => q.tip), A0 = APP[phone ? "m" : "d"], F = formAt(phone ? "m" : "d"), at = (html, pose, q) => { const [x, y] = aim(parts.find((c) => c.html === html), q); return [pose[0] + x * pose[2], pose[1] + y * pose[2] + 8, phone ? .6 : 1, 1]; };
  const far = phone ? 700 : 900, P = {}, off = ([x, y, s], dx, dy, o = 1) => [x + dx, y + dy, s, o];
  P[b("popup", 1)] = at(sheet, F[b("popup", 1)], ".x"); P[b("popup")] = off(P[b("popup", 1)], 240, far); P[b("popup", 2)] = off(P[b("popup", 1)], 50, 60, 0);
  P[b("three")] = at(app, A0, ".more"); P[b("three") - 1] = off(P[b("three")], 200, far);
  [".pick", ".f-off", ".apply"].forEach((q, i) => { P[b("three", i + 1)] = at(sheet, F[b("three", i + 1)], q); });
  P[b("three", 4)] = at(app, A0, ".place"); P[b("three", 5)] = off(P[b("three", 4)], 0, 60, 0);
  tip.at = track(P);
  words = leaves.flatMap((l) => {
    const p = WORDS[l.id], all = [...l.children]; l.classList.toggle("mid", !p); l.style.transform = `scale(${k})`;
    const starts = all.map((e) => b(l.id) + +e.querySelector("[data-b]").dataset.b);
    return all.map((e, i) => { // each paragraph has the page to itself
      e.style.cssText = p ? (phone ? "left:-172px;top:-346px;width:346px" : `left:${p[0]}px;top:${p[1]}px;width:${p[2]}px`) : "";
      return { e, from: starts[i], to: (starts[i + 1] ?? b(l.id) + +l.dataset.beats) - 1, spans: [...e.querySelectorAll("[data-b]")].map((s) => ({ s, at: b(l.id) + +s.dataset.b })) };
    });
  });
  // The stores fill the page from edge to edge, in whatever grid of exactly 2,300 fits it best
  const cv = unit.querySelector("canvas"), h = phone ? H / 2 + 170 : H / 2 + 150, r = Math.min(3, k * devicePixelRatio);
  const [cols, lines] = [[46, 50], [50, 46], [92, 25], [100, 23], [115, 20]].reduce((a, c) => (Math.abs(W / c[0] * c[1] - h * .84) < Math.abs(W / a[0] * a[1] - h * .84) ? c : a));
  cv.style.cssText = `width:${W}px;height:${h}px;margin-top:${H / 2 - h / 2}px`; cv.width = W * r; cv.height = h * r; Object.assign(cv, { r, h, cols, step: W / cols, lines, last: -1 });
}

// One mark for every store: fifty, then all of them
const INK = ["#f4711f", "#ef6212", "#f98a3e", "#e9580a", "#f67a2c"];
function dots(cv, t, o) {
  const key = t + o * 9; if (cv.last === key) return; cv.last = key;
  const c = cv.getContext("2d"), { h, cols, step, lines } = cv, n = 2300, per = 10, gap = phone ? 35.5 : 127.3, big = phone ? 24.5 : 54, top = h - lines * step;
  c.setTransform(cv.r, 0, 0, cv.r, 0, 0); c.clearRect(0, 0, W, h);
  const x0 = W / 2 - gap * (per - 1) / 2, rows = 50 / per, gy = phone ? 35.5 : 96, y0 = phone ? 92 : 60;
  for (let i = n - 1; i >= 0; i--) {
    const x = (i % cols + .5) * step, y = top + (Math.floor(i / cols) + .5) * step;
    if (i < 50) {
      const q = ease(clamp(t * 1.5)), a = ease(clamp(o * 2.2 - i / 50)), s = mix(big, step * .68, q) * a, X = mix(x0 + i % per * gap, x, q), Y = mix(y0 + Math.floor(i / per) * gy, y, q);
      c.fillStyle = INK[i * 7 % 5]; c.fillRect(X - s / 2, Y - s / 2, s, s);
    } else {
      const a = clamp(t * 2.1 - .45 - Math.hypot(x, y - top) / Math.hypot(W, h) * .6); if (a <= 0) continue;
      const s = step * .68 * ease(clamp(a * 3)); c.fillStyle = INK[(i * 7 + (i >> 3)) % 5]; c.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
}

// A beat holds still for the first and last part of its scroll, and turns in between
const turn = (f) => clamp((f - .14) / .72);
// The page where it all comes together is Home Depot orange
const glow = (p) => Math.min(ease(clamp((p - b("three") + .62) / .3)), ease(clamp((b("three", 5) + .66 - p) / .3)));
function draw(p) {
  const i = Math.min(N - 1, Math.floor(p)), f = p - i, now = Math.round(p), lin = turn(f), g = glow(p);
  pin.style.background = `rgb(${PAPER.map((c, n) => Math.round(mix(c, HOT[n], g)))})`; pin.classList.toggle("hot", g > .5);
  for (const q of parts) {
    // The goods leave and the bulbs arrive in one sweep, so nobody lags there
    const lag = i === b("bulbs") - 1 ? 0 : q.lag || 0, t = ease(lag ? clamp(lin * (1 + lag) - lag) : lin), Q = q.at[i + 1], P = q.at[i].idle && !Q.idle ? { ...Q, o: 0 } : q.at[i], y = q.e.style, v = {};
    for (const n in Q) if (n !== "idle") v[n] = mix(P[n], Q[n], t);
    v.o = P.o < Q.o ? mix(P.o, Q.o, clamp(t / .25)) : mix(P.o, Q.o, clamp((t - .75) / .25)); // solid while travelling
    if (q.dip) v.o = P.o < Q.o ? clamp(t * 2 - 1) : P.o > Q.o ? clamp(1 - t * 3) : v.o;
    if (q.dots) v.o = P.o < Q.o ? clamp(t * 2 - 1) : P.o > Q.o ? clamp(1 - t * 3) : P.o;
    if (q.hop && i === b(q.over)) v.y -= q.hop[+phone] * 4 * t * (1 - t);
    if (q.app) { const n = now - b("three"); q.e.firstElementChild.dataset.q = n >= 0 && n < 7 ? Math.min(n, 5) : "-"; }
    y.visibility = v.o < .004 ? "hidden" : ""; if (y.visibility) continue;
    y.opacity = clamp(v.o); y.transform = `translate(${v.x + (q.side || 0) * W / 2}px,${v.y + (v.q || 0) * (H / 2 - (phone ? 400 : 450)) + (q.foot ? H / 2 - (phone ? 400 : 450) : 0) - (q.clear && phone ? 58 / k - 58 : 0)}px) rotate(${v.r}deg) scale(${v.s})`;
    for (const n in v) if (!BASE.has(n)) y.setProperty("--" + n, v[n]);
    if ("v" in v) rule(q.e, Math.round(v.v));
    if (q.dots) dots(q.e.firstElementChild, clamp((p - b("stores") - .14) / .72), P.o < Q.o ? v.o : 1);
  }
  for (const { e, from, to, spans } of words) {
    const d = p < from ? p - from : p > to ? p - to : 0, o = ease(clamp(1 - Math.max(0, Math.abs(d) - .1) * 3));
    e.style.opacity = o; e.style.visibility = o ? "" : "hidden"; e.style.setProperty("--up", `${-d * 90}px`);
    spans.forEach(({ s, at }, n) => { // the sentence being told is dark; the ones before it step back
      const on = n ? ease(clamp((p - at + .62) / .36)) : 1, next = spans[n + 1]?.at ?? 1e9, past = ease(clamp((p - next + .62) / .36));
      s.style.opacity = on; s.style.setProperty("--past", past);
    });
  }
}
function rule(e, v) {
  const ok = v < 50, [say, act] = e.querySelector(".say").children;
  e.querySelector(".amt").textContent = `$${v}`; say.textContent = ok ? "No manager needed" : "Needs a manager"; act.textContent = ok ? "Apply" : "Send for approval";
  e.firstElementChild.classList.toggle("over", !ok); e.querySelector(".dial").style.setProperty("--at", v / 100);
}

/* ---------- Panels ---------- */
const TURN = 800; // how long one beat takes to become the next
const PANELS = leaves.flatMap((l) => [...l.children].map((e, i, all) => {
  const from = b(l.id) + +e.querySelector("[data-b]").dataset.b, next = all[i + 1]?.querySelector("[data-b]").dataset.b, to = b(l.id) + +(next ?? l.dataset.beats) - 1;
  // A sentence gets time to be read before the next one comes; a beat with no words is only a beat
  const words = (n) => e.querySelector(`[data-b="${n - b(l.id)}"]`)?.textContent.trim().split(/\s+/).length;
  const holds = Array.from({ length: to - from }, (_, k) => { const w = words(from + k); return w ? 260 + w * 175 : 420; });
  return { from, to, holds, all: holds.reduce((t, h) => t + h + TURN, 0), clock: 0 };
})), LAST = PANELS.length - 1;
// Where a panel has got to, as a beat
function reached(q) {
  if (calm.matches || q.clock >= q.all) return q.to;
  let t = q.clock, at = q.from;
  for (const h of q.holds) { if (t < h) return at; t -= h; if (t < TURN) return at + t / TURN; t -= TURN; at++; }
  return q.to;
}
// From one panel to the next: what is left of this one hurries by, then the page turns
function between(s) {
  const j = Math.min(LAST, Math.floor(s)), f = s - j, P = PANELS[j], Q = PANELS[j + 1], x = reached(P); if (!Q || f < .0005) return x;
  const y = reached(Q), a = Math.min(.35, (P.to - x) * .12), z = Math.min(.35, (y - Q.from) * .12);
  return f < a ? mix(x, P.to, f / a) : f > 1 - z ? mix(Q.from, y, (f - 1 + z) / z) : P.to + (f - a) / (1 - a - z);
}

/* ---------- Scrolling ---------- */
const beat = () => (story.offsetHeight - pin.offsetHeight) / LAST, here = () => (scrollY - story.offsetTop) / beat();
let raf = 0, idle = 0, rest = 0, moving = 0, held = false, goal = null;
const shape = () => `${pin.clientWidth}x${pin.clientHeight}`;
let was = 0, place = 0; // place: where the reader was before the window changed shape
const paint = () => { raf = 0; const s = Math.min(LAST, Math.max(0, here())); if (shape() === was) place = here(); draw(between(calm.matches ? Math.round(s) : s)); };
const halt = () => { cancelAnimationFrame(moving); moving = 0; goal = null; clearTimeout(idle); };
function glide(to) {
  cancelAnimationFrame(moving); clearTimeout(idle); rest = to; goal = to; stop();
  const a = scrollY, z = story.offsetTop + to * beat(), t0 = performance.now(), ms = calm.matches ? 1 : 300 + Math.min(1.4, Math.abs(z - a) / beat()) * 620, out = Math.abs(z - a) / beat() > .9;
  const tick = (now) => {
    const t = clamp((now - t0) / ms); scrollTo({ top: mix(a, z, out ? t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2 : 1 - (1 - t) ** 3), behavior: "instant" });
    if (t < 1) moving = requestAnimationFrame(tick); else { moving = 0; goal = null; arrive(to); }
  };
  moving = requestAnimationFrame(tick);
}
// Scrolling is the reader's own. When it stops between two panels, the page finishes turning the way it was going.
function settle() {
  const s = here(), d = s - rest; if (held) return;
  if (calm.matches || s >= LAST || s < 0) return arrive(Math.round(Math.min(LAST, Math.max(0, s))));
  const to = Math.abs(d) < .02 ? Math.round(rest) : d > 0 ? Math.ceil(s - .03) : Math.floor(s + .03);
  Math.abs(story.offsetTop + to * beat() - scrollY) < 1 ? arrive(to) : glide(to);
}
const turnTo = (d) => {
  const s = here(); if (s > LAST + .05) { if (d < 0) glide(LAST); return d < 0; }
  const to = goal !== null ? goal + d : d > 0 ? Math.floor(s + .05) + 1 : Math.ceil(s - .05) - 1;
  if (to > LAST) { halt(); document.querySelector("#did").scrollIntoView({ behavior: calm.matches ? "instant" : "smooth" }); } else if (to >= 0) glide(to);
  return true;
};

/* ---------- Playing a panel ---------- */
let on = -1, playing = 0, paused = false, then = 0;
const stop = () => { cancelAnimationFrame(playing); playing = 0; };
function arrive(j) {
  rest = j;
  if (j !== on) { on = j; paused = false; PANELS.forEach((q, i) => { if (i !== j) q.clock = i < j ? q.all : 0; }); }
  play();
}
function play() {
  stop(); const q = PANELS[on]; buttons(); if (paused || calm.matches || q.clock >= q.all) return paint();
  then = performance.now();
  const tick = (now) => {
    q.clock = Math.min(q.all, q.clock + Math.min(50, Math.max(0, now - then))); then = now; paint(); ring(q);
    playing = q.clock < q.all ? requestAnimationFrame(tick) : 0; if (!playing) buttons();
  };
  playing = requestAnimationFrame(tick);
}
function replay(q) { // run it back, then play it again
  stop(); const t0 = performance.now(), ms = 260 + (q.to - q.from) * 60;
  const tick = (now) => { const t = clamp((now - t0) / ms); q.clock = q.all * (1 - ease(t)); paint(); ring(q); if (t < 1) playing = requestAnimationFrame(tick); else play(); };
  playing = requestAnimationFrame(tick);
}

const chevron = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const bar = document.createElement("div"); bar.className = "turner"; bar.role = "group"; bar.ariaLabel = "Slideshow";
bar.innerHTML = `<button type="button">${chevron("m14.5 5-7 7 7 7")}</button><button type="button" class="play"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="15"/><circle class="arc" cx="22" cy="22" r="15" pathLength="1"/><path class="i-pause" d="M19 17.5v9M25 17.5v9"/><path class="i-play" d="M19.3 16.8v10.4l8.2-5.2z"/><path class="i-again" d="M26.6 19.4a5.3 5.3 0 1 0 .7 3.4M27.3 16.2v3.6h-3.6"/></svg><b aria-hidden="true"></b></button><button type="button">${chevron("m9.5 5 7 7-7 7")}</button>`;
pin.append(bar);
const [back, mid, next] = bar.children;
const ring = (q) => mid.style.setProperty("--t", q.all ? q.clock / q.all : 0);
function buttons() {
  const q = PANELS[on], done = q.clock >= q.all, state = !q.all || calm.matches ? "none" : paused ? "play" : done ? "again" : "pause";
  back.disabled = on === 0; mid.lastChild.textContent = on + 1; mid.disabled = state === "none"; mid.dataset.is = state; ring(q);
  back.ariaLabel = "Previous panel"; next.ariaLabel = on === LAST ? "On to what I did" : "Next panel"; mid.ariaLabel = { pause: "Pause this panel", play: "Play this panel", again: "Play this panel again", none: "Nothing to play on this panel" }[state];
  bar.ariaLabel = `Slideshow, panel ${on + 1} of ${LAST + 1}`;
}
back.addEventListener("click", () => turnTo(-1)); next.addEventListener("click", () => turnTo(1));
mid.addEventListener("click", () => { const q = PANELS[on]; if (!paused && q.clock >= q.all) return replay(q); paused = !paused; if (paused) { stop(); buttons(); } else play(); });

/* ---------- Hands on ---------- */
const ours = (e) => e.target.closest?.(".turner");
addEventListener("scroll", () => { raf ||= requestAnimationFrame(paint); if (!moving) { if (Math.abs(here() - rest) > .002) stop(); clearTimeout(idle); idle = setTimeout(settle, 170); } }, { passive: true });
for (const n of ["wheel", "touchstart", "pointerdown"]) addEventListener(n, (e) => { if (!ours(e)) { halt(); idle = setTimeout(settle, 170); } }, { passive: true });
addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input,textarea,select")) return;
  const space = e.key === " " && !e.target.closest?.("a,button"), d = e.key === "ArrowRight" || e.key === "PageDown" || (space && !e.shiftKey) ? 1 : e.key === "ArrowLeft" || e.key === "PageUp" || space ? -1 : 0;
  if (d && here() > -.5 && here() < LAST + (d > 0 ? .05 : e.key === "ArrowLeft" ? 9 : .6)) { if (turnTo(d)) e.preventDefault(); } else if (/^(Arrow|Page|Home|End)/.test(e.key)) halt();
});
addEventListener("pointerdown", (e) => { held = e.pointerType === "mouse" && !ours(e); }); addEventListener("pointerup", () => { if (held) { held = false; clearTimeout(idle); idle = setTimeout(settle, 170); } });
let swipe = null; // a sideways swipe turns the page too
addEventListener("touchstart", (e) => { held = true; swipe = e.touches.length === 1 && e.target.closest?.(".pin") && !ours(e) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
for (const n of ["touchend", "touchcancel"]) addEventListener(n, (e) => {
  if (e.touches.length) return; held = false; clearTimeout(idle);
  const t = e.changedTouches[0], x = swipe && n === "touchend" ? t.clientX - swipe[0] : 0;
  if (Math.abs(x) > 44 && Math.abs(x) > 2 * Math.abs(t.clientY - swipe[1])) turnTo(x < 0 ? 1 : -1); else if (!moving) idle = setTimeout(settle, 200);
}, { passive: true });
calm.addEventListener("change", () => arrive(rest));

function fit() {
  const at = place, inside = was && at < LAST + .1; story.style.setProperty("--beats", LAST);
  const w = pin.clientWidth, h = pin.clientHeight, key = shape();
  if (key === was) return;
  phone = w / h < .85; const c = phone ? Math.max(0, h - (h - 74) / .95) : Math.max(0, h - (h - 70) / .985); // room for the controls under the lowest thing on stage
  k = phone ? Math.min(w / 400, (h - c) / 800) : Math.min(w / 1600, (h - c) / 900); W = w / k; H = (h + c) / k; pin.style.setProperty("--bar", `${c}px`); build();
  if (inside && was) scrollTo({ top: story.offsetTop + at * beat(), behavior: "instant" });
  const first = !was; was = key; rest = Math.round(Math.max(0, Math.min(LAST, here()))); first ? arrive(rest) : paint();
}
new ResizeObserver(fit).observe(pin); fit();
document.fonts?.ready.then(() => { build(); paint(); });
