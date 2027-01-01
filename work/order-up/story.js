// A picture book that turns with the scroll. The words live in index.html: one .leaf per page, one [data-b] per beat.
// This file acts them out. Every thing on stage has a pose per beat, [x, y, scale, opacity, rotation, extras], measured
// from the centre of a 1600 x 900 stage, or 400 x 800 on a phone. Extras become CSS variables. Nothing needs pressing.
const story = document.querySelector("#story"), pin = story.querySelector(".pin"), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const A = "/assets/order-up/", leaves = [...pin.querySelectorAll(".leaf")], START = {};
let N = 0;
for (const l of leaves) { START[l.id] = N; N += +l.dataset.beats; }
const b = (page, n = 0) => START[page] + n, size_ = (page) => +document.getElementById(page).dataset.beats;

/* ---------- Props ---------- */
const img = (src, c = "") => `<img class="${c}" src="${src}" alt="" draggable="false">`;
const roll = (to, from) => `<span class="roll"><span>${to}</span><span>${from}</span></span>`;
const cross = '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>';
const STEPS = ["Print the order", "Cancel it", "Switch apps", "Scan the receipt", "Build it all again", "Take $10 off", "Finish the sale"];
const receipt = `<div class="paper"><div class="receipt long"><p><span>Order 2047</span></p><p><span>6 light bulbs</span><span>$300.00</span></p><ol>${STEPS.map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join("")}</ol></div></div>`;
const line = (cost, dark) => `<div class="item">${dark ? img(A + "led-off.webp", "thumb") : img("/assets/bulb.webp", "thumb lit")}<p><small>SKU #1001534130</small><b>Philips</b> Hue Smart Wireless Light Bulb</p><p>${cost}</p><i class="more"></i></div>`;
const rows = line(`<b>$50.00</b> each<small>Qty ${roll("5", "6")}</small>`) + line("<s>$50.00</s> <b>$40.00</b> each<em>$10.00 discount (Damaged)</em>", 1);
const panel = `<div class="ui panel"><div><header><span>Order 2047</span><span>Total $300.00</span></header>${rows}</div></div>`;
const cell = (label, to, from, c) => `<div>${label}<span class="${c}">${roll(to, from)}</span></div>`;
const sheet = `<div class="ui sheet"><h4>Apply markdown</h4><span class="x">${cross}</span><div class="grid"><div>Reason for Markdown<span class="pick">${roll("6 - Damaged", "Choose a reason")}<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></div><div>Qty (of 6)<span>1</span></div>${cell("Percent off", "20%", "0%", "f-pct")}${cell("Dollars off", "$10.00", "$0.00", "f-off")}${cell("New price", "$40.00", "$50.00", "f-new")}</div><div class="foot"><span>Cancel</span><span class="apply">Apply</span></div></div>`;
const app = `<div class="ui app"><header><b>Order 2047</b><span>Counter 3</span></header><div class="lines"><div class="rows"><div>${rows}</div></div><div class="add">Add an item</div><div class="fly">${sheet}</div></div><aside><h4>Order summary</h4><p><span>6 items</span><span>$300.00</span></p><p class="cut"><span>Markdown</span><span>−$10.00</span></p><p class="sum-t"><span>Total</span><span>${roll("$290.00", "$300.00")}</span></p><div class="place"><span>Place order</span><span>Order placed</span></div></aside></div>`;
// Where the form could go, drawn small: the order on the left, its total on the right
const bits = "<u></u><u></u>", bulb = img("/assets/bulb.webp"), total = (x = "") => `<div class="m-t">${x}<u></u><b>$300</b></div>`, item = `<div class="m-i">${bulb}<span>${bits}</span><b>6</b></div>`;
const form = "<h5>Markdown</h5><em></em><em></em><strong></strong>";
const SPOTS = [
  [`${item}${total()}<div class="m-p modal">${form}</div>`, "On top of the order", "It covered the item."],
  [`<div class="m-p full">${bulb}${form}</div>`, "On its own page", "The total disappeared."],
  [`${item}${total("<h5>Markdown</h5><em></em><em></em>")}`, "With the total", "It marked down all six."],
  [`${item}${total()}<div class="m-p by">${form}</div>`, "Beside the item", "Everything stayed in view."],
];
const split = `<div class="ui split"><div><span class="set">${bulb.repeat(5)}${img("/assets/bulb.webp", "back")}</span><p><b>${roll("5", "6")}</b> × $50.00</p><strong>${roll("$250.00", "$300.00")}</strong></div><div class="one"><span class="set">${img(A + "led-off.webp")}</span><p><b>1</b> × $40.00<em>$10.00 discount (Damaged)</em></p><strong>$40.00</strong></div><footer><span>Total</span><strong>${roll("$290.00", "$300.00")}</strong></footer></div>`;
const limit = '<div class="ui limit card"><p><span>Markdown</span><b class="amt"></b></p><div class="dial"><i></i></div><div class="say"><span></span><b></b></div></div>';
const goods = { box: 330, plant: 306, drill: 300, lamp: 297 }, good = (n) => `<img class="good" src="${A + n}.webp" alt="" style="width:${goods[n]}px">`;
const HIGH = { box: 244, plant: 360, drill: 330, lamp: 469 };
const label = (was, now) => `<div class="label">${roll(now, was)}</div>`;

/* ---------- Poses ---------- */
const IN = { k: 1 };
// run(from, to, pose): the same pose for a run of beats. show(): comes up from below, leaves above, or the other way round.
const run = (from, to, pose) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, [...pose]]));
const moved = ([x, y, s, , r, e], dx, dy, dr = 0) => [x + dx, y + dy, s, 1, (r || 0) + dr, e];
const show = (page, pose, { dx = 0, dy = 900, ox = 0, oy = -1000, from = 0, to = size_(page) - 1, turn = 0 } = {}) => ({ [b(page, from) - 1]: moved(pose, dx, dy, turn), ...run(b(page, from), b(page, to), pose), [b(page, to) + 1]: moved(pose, ox, oy, -turn) });
const both = (d, m, page, o = {}) => ({ d: show(page, d, o), m: show(page, m, { ...o, ...Object.fromEntries(["dx", "dy", "ox", "oy"].filter((n) => n in o).map((n) => [n, o[n] * .7])) }) });

const SHELF = 268, LOW = [60, 300]; // where things stand: one long shelf, or two short ones on a phone
const stand = (n, x, s, y) => [x, y - HIGH[n] * s / 2 + 3, s, 1, 0];
const PLACES = [["box", -470, -88, 0, 1, "$30.00", "$24.00"], ["plant", -130, 92, 0, 1, "$20.00", "$16.00"], ["drill", 185, -88, 1, .88, "$90.00", "$72.00"], ["lamp", 500, 92, 1, .78, "$60.00", "$48.00"]];
const SLIDE = { dx: 0, dy: -1000, ox: -1700, oy: 0 };
const mSlide = { dx: 0, dy: -1050, ox: -460, oy: 0 };
const priced = (o, page) => { const c = structuredClone(o); for (const n of [1, 2]) if (c[b(page, n)]) c[b(page, n)][5] = IN; return c; };
const BULBS = Array.from({ length: 6 }, (_, i) => i);
// Twelve stores, twelve receipts
const crowd = BULBS.concat(BULBS).map((_, i) => ({ i, d: [(i - 5.5) * 138, 300 - [0, 90, 30, 120, 60, 10, 105, 45, 130, 20, 80, 40][i] + 120, .44, 1, [-3, 2, -1, 3, -2, 1, -2, 3, 0, -3, 2, -1][i]], m: [(i - 5.5) * 34, 285 - [0, 45, 15, 60, 30, 5, 52, 22, 65, 10, 40, 20][i], .26, 1, [-3, 2, -1, 3, -2, 1, -2, 3, 0, -3, 2, -1][i]] }));
const feed = (x, s, base, r = 0) => Object.fromEntries([[b("steps") - 1, [x, base + 520 * s, s, 1, r]], ...Array.from({ length: 8 }, (_, n) => [b("steps", n), [x, base - (190 + Math.min(n + 1, 7) * 86 + (n === 7 ? 46 : 0)) * s + 448 * s, s, 1, r]])]);

const side = (s) => ({ html: img(A + `sketch-${s < 0 ? "l" : "r"}.webp`, "shelf"), side: s,
  d: { [b("cover")]: [s < 0 ? 205 : -175, 0, 1, 1], [b("dings")]: [s * 420, 0, 1, 1], [b("stores", 1)]: [s * 420, 0, 1, 1], [b("home")]: [s < 0 ? 205 : -175, 0, 1, 1] },
  m: { [b("cover")]: [s * 114, 0, .8, 1], [b("dings")]: [s * 330, 0, .8, 1], [b("stores", 1)]: [s * 330, 0, .8, 1], [b("home")]: [s * 114, 0, .8, 1] } });
const shelf = (y, only) => { const o = { [b("dings") - 1]: [0, y[0] + 500, 1, 1], ...run(b("dings"), b("bulbs"), [0, y[0] + 56, 1, 1]), [b("bulbs") + 1]: [0, y[0] + 600, 1, 1] }, m = (v) => ({ [b("dings") - 1]: [0, v + 400, .5, 1], ...run(b("dings"), b("dings", 1), [0, v + 28, .5, 1]), ...(v === LOW[1] ? { [b("bulbs")]: [0, v + 28, .5, 1], [b("steps")]: [0, v + 400, .5, 1] } : { [b("bulbs")]: [0, v - 700, .5, 1] }) }); return { html: img(A + "beam.webp", "beam"), d: only ? {} : o, m: m(y[1]) }; };

const SHEET = { d: [-276, 128, 1, 1, -1.5], m: [0, 125, .66, 1, -2] };
const pop = (s, far) => ({ [b("popup") - 1]: moved(s, 0, far, 6), [b("popup")]: [...s, IN], [b("popup", 1)]: [...s, { k: 1, z: 1 }], [b("popup", 2)]: [s[0], s[1] + far, s[2], 1, 8, IN], [b("popup", 3)]: [...s, { k: 0, z: 0 }], [b("popup", 4)]: moved(s, 0, -far) });
// What had been typed falls off the form
const lost = [["6 - Damaged", -118, -76, [110, 392, -8], [-118, 352, -7]], ["20%", -178, 38, [250, 408, 7], [-38, 366, 9]], ["$10.00", -8, 38, [366, 384, -11], [44, 346, -10]], ["$40.00", 160, 38, [500, 404, 6], [130, 362, 6]]];
const fall = (s, [, x, y, ...at], m) => { const h = [s[0] + x * s[2], s[1] + y * s[2]], [X, Y, R] = at[m], z = m ? .74 : 1.1; return { [b("popup", 2)]: [h[0], h[1] + 800, z, 0, 0], [b("popup", 3)]: [X, Y, z, 1, R], [b("popup", 4)]: [X, Y + 400, z, 1, R * 3] }; };

const BIN = { d: [[-330, 165, .98], [350, 165, .98]], m: [[-96, 205, .33], [98, 205, .33]] };
const bins = (front) => [0, 1].map((i) => ({ html: img(A + `bin${i ? "" : "-plain"}${front ? "-front" : ""}.webp`, "bin"), ...both([...BIN.d[i], 1], [...BIN.m[i], 1], "word", { oy: 900 }) }));
const inBin = (n, x, y, s, r) => { const P = (q, i) => [BIN[q][i][0] + x * BIN[q][i][2], BIN[q][i][1] + y * BIN[q][i][2], s * BIN[q][i][2], 1, r], f = (q, far) => ({ [b("word") - 1]: moved(P(q, 0), 0, -far), [b("word")]: P(q, 0), [b("word", 1)]: P(q, 1), [b("word", 2)]: moved(P(q, 1), 0, far) }); return { html: good(n), d: f("d", 900), m: f("m", 760), hop: [330, 130] }; };

const THINGS = [
  side(-1), side(1),
  shelf([SHELF, LOW[0]], 1), shelf([SHELF, LOW[1]]),
  ...PLACES.map(([n, x, mx, row, ms], i) => ({ html: good(n), lag: i * .25, d: show("dings", stand(n, x, 1, SHELF), { ...SLIDE, turn: i % 2 ? 14 : -14 }), m: show("dings", stand(n, mx, .46 * ms, LOW[row]), { ...mSlide, turn: i % 2 ? 14 : -14 }) })),
  ...PLACES.map(([, x, mx, row, , was, now]) => ({ html: label(was, now), d: priced(show("dings", [x, SHELF + 61, 1, 1], { dy: 500, ox: -1700, oy: 0 }), "dings"), m: priced(show("dings", [mx, LOW[row] + 31, .56, 1], { dy: 400, ox: -460, oy: 0 }), "dings") })),
  ...BULBS.map((i) => ({ html: `<div class="lamp${i === 3 ? " off" : ""}">${img(i === 3 ? A + "led-off.webp" : "/assets/bulb.webp")}</div>`, lag: i * .12, d: show("bulbs", [(i - 2.5) * 200, SHELF - 142, 1, 1], { dx: 1700, dy: 0, ox: 0, oy: 700 }), m: show("bulbs", [(i % 3 - 1) * 112, LOW[1] - 75 - (i < 3 ? 158 : 0), .53, 1], { dx: 460, dy: 0, ox: 0, oy: 600 }) })),
  ...crowd.map(({ i, d, m }) => ({ html: receipt, foot: 1, lag: (i * 5 % 12) * .05, ...(() => { const f = (p, q, o) => { const s = show("twelve", p, o); s[b("twelve", 1)][1] += q; s[b("twelve", 1)][4] *= 3; return s; }; return { d: f(d, 130, { dy: 700, oy: 800 }), m: f(m, 90, { dy: 600, oy: 700 }) }; })() })),
  { html: receipt, foot: 1, d: { ...feed(330, 1, 450), [b("twelve")]: [330, 1100, 1, 1, 4] }, m: { ...feed(0, .5, 400), [b("twelve")]: [0, 750, .5, 1, 4] } },
  { html: panel, ...both([0, 90, 1.077, 1], [0, 60, .97, 1], "popup") },
  { html: sheet, d: pop(SHEET.d, 900), m: pop(SHEET.m, 760) },
  { html: `<div class="ui mark">${img("/assets/bulb.webp")}<p></p></div>`, mark: 1, d: {}, m: {}, dip: 1 },
  ...lost.map((l) => ({ html: `<div class="ui scrap">${l[0]}</div>`, lag: .3, foot: 1, d: fall(SHEET.d, l, 0), m: fall(SHEET.m, l, 1) })),
  ...SPOTS.map(([html, name, why], i) => ({ say: 1, html: `<div class="try"><div class="mini">${html}</div><b>${name}</b><span>${why}</span></div>`, ...(() => { const d = [(i - 1.5) * 286, 160, .79, 1], m = [i % 2 ? 92 : -92, i > 1 ? 272 : 50, .5, 1], f = (q, p) => { const s = structuredClone(show("spots", p, q ? { dy: 760, oy: -1000 } : {})); s[b("spots", 1)][5] = IN; s[b("spots", 2)][5] = IN; return s; }; return { d: f(0, d), m: f(1, m) }; })(), won: i === 3, lag: i * .1 })),
  { html: app, act: "three", ...both([0, 52, .903, 1], [0, 66, 1, 1], "three") },
  { html: split, d: (() => { const s = structuredClone(show("split", [0, 170, 1.077, 1])); s[b("split", 1)][5] = s[b("split", 2)][5] = IN; return s; })(), m: (() => { const s = structuredClone(show("split", [0, 130, 1, 1], { dy: 760, oy: -1000 })); s[b("split", 1)][5] = s[b("split", 2)][5] = IN; return s; })() },
  ...bins(0), inBin("lamp", 78, -112, .56, 8), inBin("plant", -58, -84, .62, -6), inBin("box", 10, -10, .74, -9), ...bins(1),
  ...["Keeping customers happy", "Damaged items"].map((t, i) => ({ say: 1, html: `<div class="name">${t}</div>`, ...both([BIN.d[i][0] + 20, 410, 1, 1], [BIN.m[i][0] + 2, 296, .46, 1], "word", { oy: 900 }) })),
  { html: limit, ...(() => { const f = (p, o) => { const s = structuredClone(show("rule", p, o)); s[b("rule") - 1][5] = s[b("rule")][5] = { v: 60 }; s[b("rule", 1)][5] = s[b("rule", 2)][5] = { v: 45 }; return s; }; return { d: f([0, 165, 1.2, 1]), m: f([0, 90, .6, 1], { dy: 760, oy: -1000 }) }; })() },
  ...[["4 minutes", "Before", 4], ["1 minute", "After", 1]].map(([t, w, n], i) => ({ say: 1, foot: 1, html: `<div class="paper"><div class="receipt time" style="--n:${n}"><span>${w}</span><b>${t}</b>${n > 1 ? `<ol>${STEPS.map((q) => `<li>${q}</li>`).join("")}</ol>` : ""}</div></div>`, d: show("pilot", [i ? 290 : -270, 462 - n * 80, 1, 1], { oy: 900 }), m: show("pilot", [i ? 92 : -92, 407 - n * 107.5 * .46, .46, 1], { dy: 700, oy: 700 }) })),
  { html: '<canvas></canvas>', dots: 1, d: { ...run(b("stores"), b("stores", 1), [0, 130, 1, 1]) }, m: { ...run(b("stores"), b("stores", 1), [0, 90, 1, 1]) } },
  { html: '<div class="tip"></div>', tip: 1, d: {}, m: {} },
];
// Where the words sit on each page: [left, top, width], from the centre
const M = -560, WORDS = { cover: 0, home: 0, dings: [M, -350, 1000], bulbs: [M, -350, 1060], steps: [M, -340, 530], twelve: [M, -350, 1120], popup: [M, -350, 1120], spots: [M, -350, 1120], three: [M, -388, 1120], split: [M, -350, 1120], word: [M, -350, 1120], rule: [M, -350, 1080], pilot: [M, -350, 1120], stores: [M, -350, 1120] };
const PAPER = "#fbf8f0";

/* ---------- The stage ---------- */
const mix = (x, y, t) => x + (y - x) * t, clamp = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t);
const KEYS = ["x", "y", "s", "o", "r"], BASE = new Set(KEYS);
// Off stage, a thing waits unseen where it was last, or where it will first appear
function track(poses) {
  const extras = Object.assign({}, ...Object.values(poses).map((p) => p[5])), zero = Object.fromEntries(Object.keys(extras).map((n) => [n, n === "v" ? extras[n] : 0]));
  const at = Array.from({ length: N + 1 }, (_, i) => poses[i] && { ...zero, ...Object.fromEntries(KEYS.map((n, j) => [n, poses[i][j] ?? 0])), ...poses[i][5] });
  let last = { ...at.find(Boolean), o: 0 };
  return at.map((p) => (p ? (last = p) : (last = { ...last, o: 0 })));
}
const element = (html) => { const e = document.createElement("div"); e.className = "el"; e.innerHTML = html; return e; };
const unit = document.createElement("div"); unit.className = "unit"; pin.prepend(unit);
let phone, k, W, H, parts, words;

// The cursor rests on whatever gets pressed next
function aim(part, q, target) {
  const host = part.e.firstElementChild; part.e.style.transform = "none"; host.classList.add("still"); host.dataset.q = q; host.offsetWidth;
  const o = part.e.getBoundingClientRect(), r = part.e.querySelector(target).getBoundingClientRect();
  host.classList.remove("still"); return [(r.left + r.width / 2 - o.left) / k, (r.top + r.height / 2 - o.top) / k];
}
function build() {
  pin.classList.toggle("phone", phone); unit.replaceChildren();
  parts = THINGS.map((t) => { const e = element(t.html); if (!t.say) e.ariaHidden = "true"; if (t.won) e.firstElementChild.classList.add("won"); unit.append(e); return { ...t, e, at: track(phone ? t.m : t.d) }; });
  unit.style.transform = `scale(${k})`;
  const tip = parts.find((q) => q.tip), three = parts.find((q) => q.act), pose = (phone ? THINGS.find((t) => t.act).m : THINGS.find((t) => t.act).d)[b("three")];
  const stops = [[0, ".more"], [1, ".pick"], [2, ".f-off"], [3, ".apply"], [4, ".place"], [5, ".place"]].map(([q, s]) => { const [x, y] = aim(three, q, s); return [pose[0] + x * pose[2], pose[1] + y * pose[2] + 10, phone ? .6 : 1, 1]; });
  const P = Object.fromEntries(stops.map((s, i) => [b("three", i), s])), sh = phone ? SHEET.m : SHEET.d, far = phone ? 700 : 900;
  P[b("three", 5)] = [stops[5][0], stops[5][1] + 60, stops[5][2], 0]; P[b("three") - 1] = [stops[0][0] + 200, far, stops[0][2], 1];
  const [ax, ay] = aim(parts.find((q) => q.html === sheet), 0, ".x"), cx = [sh[0] + ax * sh[2] + 6, sh[1] + ay * sh[2] + 14, phone ? .6 : 1];
  P[b("popup")] = [cx[0] + 260, far, cx[2], 1]; P[b("popup", 1)] = [...cx, 1]; P[b("popup", 2)] = [cx[0] + 60, cx[1] + 60, cx[2], 0];
  tip.at = track(P);
  // Rings the thing the pop-up hides
  const order = parts.find((q) => q.e.querySelector(".panel")), mark = parts.find((q) => q.mark), c = phone ? THINGS.find((t) => t.html === panel).m[b("popup")] : THINGS.find((t) => t.html === panel).d[b("popup")];
  order.e.style.transform = "none"; const o = order.e.getBoundingClientRect(), [u, v] = [".thumb", ".thumb + p"].map((n) => order.e.querySelector(n).getBoundingClientRect()), g = phone ? 7 : 14;
  const words1 = order.e.querySelector(".item p").innerHTML; mark.e.querySelector("p").innerHTML = words1;
  const edge = [(u.left - o.left) / k * c[2] + c[0] - (phone ? -14 : -22), (v.right - o.left) / k * c[2] + c[0] + (phone ? 0 : -60)], mid = c[1] + ((v.top + v.bottom) / 2 - o.top) / k * c[2], tall = (phone ? 52 : 92) * c[2] + g * 2;
  const box = mark.e.firstElementChild, lit = order.e.querySelector(".thumb").getBoundingClientRect(), wide = edge[1] - edge[0] + g * 2, x0 = (edge[0] + edge[1]) / 2 - wide / 2, y0 = mid - tall / 2, to = (q, [l, t, w]) => { q.style.cssText = `left:${l}px;top:${t}px;width:${w}px`; }, inn = (q) => [((q.left - o.left) / k * c[2] + c[0] - x0) / c[2], ((q.top - o.top) / k * c[2] + c[1] - y0) / c[2], q.width / k];
  box.style.cssText = `width:${wide / c[2]}px;height:${tall / c[2]}px`; to(box.children[0], inn(lit)); to(box.children[1], inn(v));
  mark.at = track(Object.fromEntries([1, 2].map((n) => [b("popup", n), [(edge[0] + edge[1]) / 2, mid, c[2], 1]])));
  words = leaves.flatMap((l) => {
    const p = WORDS[l.id], all = [...l.children]; l.classList.toggle("mid", !p); l.style.transform = `scale(${k})`;
    const starts = all.map((e) => b(l.id) + +e.querySelector("[data-b]").dataset.b);
    return all.map((e, i) => { // each paragraph has the page to itself
      e.style.cssText = p ? (phone ? "left:-172px;top:-338px;width:344px" : `left:${p[0]}px;top:${p[1]}px;width:${p[2]}px`) : "";
      return { e, from: starts[i], to: (starts[i + 1] ?? b(l.id) + +l.dataset.beats) - 1, spans: [...e.querySelectorAll("[data-b]")].map((s) => ({ s, at: b(l.id) + +s.dataset.b })) };
    });
  });
  const cv = unit.querySelector("canvas"), w = phone ? 360 : 1120, h = phone ? 440 : 500, r = Math.min(3, k * devicePixelRatio);
  cv.style.cssText = `width:${w}px;height:${h}px`; cv.width = w * r; cv.height = h * r; cv.r = r; cv.last = -1;
}

// One mark for every store: fifty, then all of them
const INK = ["#f4711f", "#ef6212", "#f98a3e", "#e9580a", "#f67a2c"];
function dots(cv, t, o) {
  const key = t + o * 9; if (cv.last === key) return; cv.last = key;
  const c = cv.getContext("2d"), w = phone ? 360 : 1120, h = phone ? 440 : 500, cols = phone ? 46 : 92, step = w / cols, n = 2300, per = phone ? 5 : 10, big = phone ? 62 : 100;
  c.setTransform(cv.r, 0, 0, cv.r, 0, 0); c.clearRect(0, 0, w, h);
  const top = (h - Math.ceil(n / cols) * step) / 2;
  for (let i = n - 1; i >= 0; i--) {
    const x = (i % cols + .5) * step, y = top + (Math.floor(i / cols) + .5) * step;
    if (i < 50) {
      const q = ease(clamp(t * 1.6)), a = ease(clamp(o * 2.2 - i / 50)), X = mix((i % per + .5) * (w / per), x, q), Y = mix((Math.floor(i / per) + .5) * (h / (50 / per)), y, q), s = mix(big * (phone ? .5 : .5), step * .66, q) * a;
      c.fillStyle = INK[i * 7 % 5]; c.fillRect(X - s / 2, Y - s / 2, s, s);
    } else {
      const a = clamp(t * 2.3 - .75 - (Math.hypot(x, (y - top)) / Math.hypot(w, h)) * .55 * 1); if (a <= 0) continue;
      const s = step * .66 * ease(clamp(a * 4)); c.fillStyle = INK[(i * 7 + (i >> 3)) % 5]; c.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
}

// A beat holds still for the first and last part of its scroll, and turns in between
const turn = (f) => clamp((f - .16) / .68);
function draw(p) {
  const i = Math.min(N - 1, Math.floor(p)), f = p - i, now = Math.round(p), lin = turn(f);
  for (const q of parts) {
    const lag = q.lag || 0, t = ease(lag ? clamp(lin * (1 + lag) - lag) : lin), P = q.at[i], Q = q.at[i + 1], y = q.e.style, v = {};
    for (const n in P) v[n] = mix(P[n], Q[n], t);
    v.o = P.o < Q.o ? mix(P.o, Q.o, clamp(t / .25)) : mix(P.o, Q.o, clamp((t - .75) / .25)); // solid while travelling
    if (q.dip) v.o = P.o < Q.o ? t : P.o > Q.o ? 1 - t : v.o;
    if (q.dots) v.o = P.o < Q.o ? t : P.o > Q.o ? clamp(1 - t * 1.5) : P.o;
    if (q.hop && P.x !== Q.x) v.y -= q.hop[+phone] * 4 * t * (1 - t);
    if (q.act) q.e.firstElementChild.dataset.q = Math.min(5, Math.max(0, now - b(q.act)));
    y.visibility = v.o < .004 ? "hidden" : ""; if (y.visibility) continue;
    y.opacity = clamp(v.o); y.transform = `translate(${v.x + (q.side || 0) * W / 2}px,${v.y + (q.foot ? H / 2 - (phone ? 400 : 450) : 0)}px) rotate(${v.r}deg) scale(${v.s})`;
    for (const n in v) if (!BASE.has(n)) y.setProperty("--" + n, v[n]);
    if ("v" in v) rule(q.e, Math.round(v.v));
    if (q.dots) dots(q.e.firstElementChild, clamp((p - b("stores") - .16) / .68), P.o < Q.o ? t : 1);
  }
  for (const { e, from, to, spans } of words) {
    const d = p < from ? p - from : p > to ? p - to : 0, o = ease(clamp(1 - Math.max(0, Math.abs(d) - .12) * 2.9));
    e.style.opacity = o; e.style.visibility = o ? "" : "hidden"; e.style.setProperty("--up", `${-d * 70}px`);
    for (const { s, at } of spans) s.style.opacity = at === from ? 1 : ease(clamp((p - at + .62) / .36));
  }
  pin.style.setProperty("--hint", clamp(1 - p * 4));
  return now;
}
function rule(e, v) {
  const ok = v < 50, [say, act] = e.querySelector(".say").children;
  e.querySelector(".amt").textContent = `$${v}.00`; say.textContent = ok ? "No manager needed" : "Needs a manager"; act.textContent = ok ? "Apply" : "Send for approval";
  e.firstElementChild.classList.toggle("over", !ok); e.querySelector(".dial").style.setProperty("--at", (v - 10) / 90);
}

/* ---------- Scrolling ---------- */
const beat = () => (story.offsetHeight - pin.offsetHeight) / (N - 1), here = () => (scrollY - story.offsetTop) / beat();
let raf = 0, idle = 0, rest = 0, moving = 0, held = false;
const shape = () => `${pin.clientWidth}x${pin.clientHeight}`;
let was = 0, place = 0; // place: where the reader was before the window changed shape
const paint = () => { raf = 0; const p = Math.min(N - 1, Math.max(0, here())); if (shape() === was) place = here(); draw(calm.matches ? Math.round(p) : p); };
const halt = () => { cancelAnimationFrame(moving); moving = 0; clearTimeout(idle); };
// Scrolling is the reader's own. When it stops between two beats, the page finishes turning the way it was going.
function settle() {
  const p = here(), d = p - rest; if (held || calm.matches || p >= N - 1 || p < 0) { rest = Math.round(Math.min(N - 1, Math.max(0, p))); return; }
  const to = Math.abs(d) < .02 ? Math.round(rest) : d > 0 ? Math.ceil(p - .03) : Math.floor(p + .03);
  rest = to; const a = scrollY, z = story.offsetTop + to * beat(), t0 = performance.now(), ms = 260 + Math.min(1, Math.abs(z - a) / beat()) * 420;
  if (Math.abs(z - a) < 1) return;
  const tick = (now) => { const t = clamp((now - t0) / ms); scrollTo({ top: mix(a, z, 1 - (1 - t) ** 3), behavior: "instant" }); moving = t < 1 ? requestAnimationFrame(tick) : 0; };
  moving = requestAnimationFrame(tick);
}
addEventListener("scroll", () => { raf ||= requestAnimationFrame(paint); if (!moving) { clearTimeout(idle); idle = setTimeout(settle, 170); } }, { passive: true });
for (const n of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(n, halt, { passive: true });
addEventListener("pointerdown", (e) => { held = e.pointerType === "mouse"; }); addEventListener("pointerup", () => { if (held) { held = false; idle = setTimeout(settle, 170); } });
addEventListener("touchstart", () => { held = true; }, { passive: true });
for (const n of ["touchend", "touchcancel"]) addEventListener(n, (e) => { if (!e.touches.length) { held = false; clearTimeout(idle); idle = setTimeout(settle, 200); } }, { passive: true });

function fit() {
  const at = place, inside = was && at < N - .9; story.style.setProperty("--beats", N - 1);
  const w = pin.clientWidth, h = pin.clientHeight, p = w / h < .85, key = shape();
  if (key === was) return;
  k = p ? Math.min(w / 400, h / 800) : Math.min(w / 1600, h / 900); W = w / k; H = h / k; phone = p; build();
  if (inside && was) scrollTo({ top: story.offsetTop + at * beat(), behavior: "instant" });
  was = key; rest = Math.round(Math.max(0, Math.min(N - 1, here()))); paint();
}
new ResizeObserver(fit).observe(pin); fit();
document.fonts?.ready.then(() => { build(); paint(); });
