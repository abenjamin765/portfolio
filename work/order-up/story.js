// You're at the counter. The words live in index.html, one .stop per scene; this file acts them out.
// A thing on stage has a pose per scene: [x, y, scale, opacity, rotation, extras], measured from the centre of a
// 1600 x 900 stage, or 400 x 800 on a phone. Scenes with no pose are off stage. Extras become CSS variables.
const story = document.querySelector("#story"), pin = story.querySelector(".pin"), root = document.documentElement;
const stops = [...story.querySelectorAll(".stop")], N = stops.length;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const A = "/assets/order-up/";

/* ---------- Props ---------- */
const img = (src, c = "") => `<img class="${c}" src="${src}" alt="" draggable="false">`;
const list = (n) => [...stops[n].querySelectorAll("li")], STEPS = list(1).map((l) => l.textContent);
const roll = (to, from) => `<span class="roll"><span>${to}</span><span>${from}</span></span>`;
const cross = '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></svg>';
const first = `<div class="old"><header><i></i>First app</header><div class="void"><p class="r"><span>Order 2047</span><span>Counter 3</span></p><p class="r"><span>6 light bulbs</span><span>$300.00</span></p><p class="r t"><span>Total</span><span>$300.00</span></p></div><b class="stamp">Canceled</b></div>`;
const second = `<div class="old"><header><i></i>Second app</header><span class="none">No items</span><div class="has"><p class="r"><span>6 light bulbs</span><span>$300.00</span></p><p class="r cut"><span>1 damaged</span><span>−$10.00</span></p><p class="r t"><span>Total</span><span class="total">${roll("$290.00", "$300.00")}</span></p></div></div>`;
const slip = '<div class="paper"><div class="receipt slip"><p><span>Order 2047</span></p><p><span>6 light bulbs</span><span>$300.00</span></p><div class="bars"></div></div></div>';
const long = `<div class="paper"><div class="receipt long"><p class="top"><span>Order 2047</span><span>Counter 3</span></p><p class="top"><span>6 light bulbs</span><span>$300.00</span></p><ol>${STEPS.map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join("")}</ol><p class="tally"><span>New total</span><span>$290.00</span></p></div></div>`;
const night = (lit) => `<div class="lamp">${lit ? "<i></i>" : ""}${img(A + `night-${lit ? "on" : "off"}.webp`, lit ? "" : "off")}</div>`;
const line = (cost, dots, dark) => `<div class="item">${dark ? img(A + "led-off.webp", "thumb") : img("/assets/bulb.webp", "thumb lit")}<p><small>SKU #1001534130</small><b>Philips</b> Hue Smart Wireless Light Bulb</p><p>${cost}</p>${dots}</div>`;
const rows = (play) => line(`<b>$50.00</b> each<small>Qty ${roll("5", "6")}</small>`, play ? '<button class="more" data-at="6" data-q="0" aria-label="Open the menu for the bulbs"></button>' : '<i class="more"></i>') + line("<s>$50.00</s> <b>$40.00</b> each<em>$10.00 discount (Damaged)</em>", '<i class="more"></i>', 1);
const panel = `<div class="ui panel"><div><header><span>Order 2047</span><span>Total $300.00</span></header>${rows()}</div></div>`;
const cell = (label, to, from, say, play) => `<div>${label}${play ? `<button data-at="6" data-q="2" aria-label="${say}">${roll(to, from)}</button>` : `<span>${roll(to, from)}</span>`}</div>`;
const sheet = (play) => `<div class="ui sheet"><h4>Apply markdown</h4>${play ? `<span class="x">${cross}</span>` : `<button class="x" data-at="4" data-q="0" aria-label="Close the pop-up">${cross}</button>`}<div class="grid"><div>Reason for Markdown${play ? `<button class="pick" data-at="6" data-q="1" aria-label="Choose a reason: damaged"><span class="roll"><span>6 - Damaged</span><span>Choose a reason</span></span>` : `<span>${roll("6 - Damaged", "Choose a reason")}`}<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>${play ? "</button>" : "</span>"}</div><div>Qty (of 6)<span>1</span></div>${cell("Percent off", "20%", "0%", "Take 20 percent off", play)}${cell("Dollars off", "$10.00", "$0.00", "Take 10 dollars off", play)}${cell("New price", "$40.00", "$50.00", "Set the price to 40 dollars", play)}</div><div class="foot"><span>Cancel</span>${play ? '<button data-at="6" data-q="3">Apply</button>' : "<span>Apply</span>"}</div></div>`;

const app = `<div class="ui app"><header><b>Order 2047</b><span>Counter 3</span></header><div class="lines"><div class="rows"><div>${rows(1)}</div></div><div class="add">Add an item</div><div class="fly">${sheet(1)}</div></div><aside><h4>Order summary</h4><p><span>6 items</span><span>$300.00</span></p><p class="cut"><span>Markdown</span><span>−$10.00</span></p><p class="sum-t"><span>Total</span><span>${roll("$290.00", "$300.00")}</span></p><button class="place" data-at="6" data-q="4"><span>Place order</span><span>Order placed</span></button></aside></div>`;
const todo = `<div class="todo">${STEPS.map((s, i) => `<button data-at="1" data-q="${i}"><i>${i + 1}</i>${s}</button>`).join("")}</div>`;
// The four layouts, drawn small: the order on the left, its total on the right
const bits = "<u></u><u></u>", bulb = img("/assets/bulb.webp"), total = (x = "") => `<div class="m-t">${x}<u></u><b>$300</b></div>`, item = `<div class="m-i">${bulb}<span>${bits}</span><b>6</b></div>`;
const form = `<h5>Markdown</h5><em></em><em></em><strong></strong>`;
const minis = [`${item}${total()}<div class="m-p modal">${form}</div>`, `<div class="m-p full">${bulb}${form}</div>`, `${item}${total("<h5>Markdown</h5><em></em><em></em>")}`, `${item}${total()}<div class="m-p by">${form}</div>`];
const fact = (l) => l.querySelector("b").outerHTML + `<span>${[...l.childNodes].slice(1).map((n) => n.textContent).join("").trim()}</span>`;
const path = `<div class="path">${list(6).map((l, i) => `<span><i>${i + 1}</i>${l.textContent}</span>`).join("")}</div>`;
const split = `<div class="ui split"><div><span class="set">${bulb.repeat(5)}${img("/assets/bulb.webp", "back")}</span><p><b>${roll("6", "5")}</b> × $50.00</p><strong>${roll("$300.00", "$250.00")}</strong></div><div class="one"><span class="set">${img(A + "led-off.webp")}</span><p><b>1</b> × $40.00<em>$10.00 discount (Damaged)</em></p><button data-at="7" data-act="undo">Undo</button><strong>$40.00</strong></div><footer><span>Total</span><strong>${roll("$300.00", "$290.00")}</strong></footer></div>`;
const why = `<div class="ui why"><div class="card"><h4>Reason for Markdown</h4><button data-at="8" data-act="why">Customer satisfaction<i></i></button><button data-at="8" data-act="why" data-ok="1">6 - Damaged<i></i></button></div><div class="card books"><h4>What the store sees</h4><p><span>Customer satisfaction</span><b>${roll("$0.00", "$10.00")}</b></p><p><span>Damaged goods</span><b>${roll("$10.00", "$0.00")}</b></p><strong>${roll("The loss shows up.", "The loss is hidden.")}</strong></div></div>`;
const ask = `<div class="ui limit card"><h4>Associate</h4><p><span>Markdown</span><b class="amt"></b></p><input type="range" min="10" max="100" step="5" value="45" aria-label="Markdown amount"><div class="say"><span role="status"></span><button data-at="9" data-act="send"></button></div></div>`;
const boss = `<div class="ui boss card"><h4>Manager</h4><div class="calm">Nothing to approve</div><div class="req"><p><b>Order 2047</b><span>6 light bulbs, $300.00</span></p><p><b class="amt"></b><span>6 - Damaged</span></p><button data-at="9" data-act="approve">Approve</button></div></div>`;
const gain = (l) => { const [was, now] = [...l.querySelectorAll("span")].map((s) => s.textContent), { part, from = 100, big = now, rows = "Before,After" } = l.dataset, [a, b] = rows.split(",");
  return `<div class="gain"><span>${l.querySelector("b").textContent}</span><b>${big}</b><p><i>${a}</i><u><s style="width:${from}%"></s></u><i>${was}</i></p><p class="now"><i>${b}</i><u><s style="width:${part}%"></s></u><i>${now}</i></p><small>${l.querySelector("small").textContent}</small></div>`; };

/* ---------- Screens ---------- */
const CREAM = "#faf7ee", PEACH = "#ffd6b8";
const HEAT = ["#fff3e8", "#ffe6d2", "#ffd3b2", "#ffbb8a", "#ff9f5e", "#ff8d45", "#ff7a26", "#f96302"]; // each old step feels hotter than the last
const word = (y, w, x = 0, o = {}) => ({ y, w, x, ...o });
const SCENES = [
  { bg: PEACH, d: word(-235, 1000), m: word(-252, 340), push: [[0, 10], [0, -96]] },
  { get bg() { return HEAT[done[1]]; }, d: word(-350, 1400, 0, { fs: 74 }), m: word(-332, 340, 0, { fs: 34 }) },
  { bg: "#000000", d: word(120, 1300), m: word(85, 350), push: [[0, 340], [0, 290]] },
  { bg: CREAM, d: word(0, 600, -80, { left: 1, fs: 84 }), m: word(-245, 352, 0, { fs: 38 }) },
  { bg: CREAM, d: word(-290, 1100, 0, { fs: 74 }), m: word(-245, 350) },
  { bg: CREAM, d: word(-270, 1100, 0, { fs: 74 }), m: word(-268, 350) },
  { bg: CREAM, d: word(-372, 1300, 0, { fs: 74 }), m: word(-348, 350, 0, { fs: 36 }) },
  { bg: "#ffffff", d: word(-255, 1100, 0, { fs: 84 }), m: word(-235, 356, 0, { fs: 36 }) },
  { bg: CREAM, d: word(-250, 1300, 0, { fs: 84 }), m: word(-262, 352, 0, { fs: 36 }) },
  { bg: CREAM, d: word(-270, 1000, 0, { fs: 84 }), m: word(-278, 352, 0, { fs: 36 }) },
  { bg: PEACH, d: word(-305, 1300, 0, { fs: 84 }), m: word(-310, 352, 0, { fs: 36 }), push: [[0, 365], [0, 345]] },
];
// Three screens hold a job the reader does in place. done = how many presses each has had.
const done = { 1: 0, 4: 0, 6: 0 }, LEN = { 1: 7, 4: 1, 6: 5 };

/* ---------- Things ---------- */
const at = (n, d, m, far = 1000) => ({ d: { [n - 1]: [d[0], d[1] + far, d[2], 1], [n]: [...d, 1], [n + 1]: [d[0], d[1] - far, d[2], 1] }, m: { [n - 1]: [m[0], m[1] + far * .85, m[2], 1], [n]: [...m, 1], [n + 1]: [m[0], m[1] - far * .85, m[2], 1] } }); // comes up from below, leaves above
const grid = (i) => [(i % 3 - 1), i > 2];
const THINGS = [
  { html: img("/assets/cards/hat.svg", "hat"), foot: 1, d: { 0: [0, -165, .8, 1], 1: [0, 500, .8, 1] }, m: { 0: [0, -80, .38, 1], 1: [0, 200, .38, 1] } },
  ...list(0).map((l, i) => ({ html: `<div class="fact">${fact(l)}</div>`, d: { 0: [i ? 555 : -545, 270, 1, 1], 1: [i ? 555 : -545, 1000, 1, 1] }, m: { 0: [i ? 94 : -94, 15, 1, 1], 1: [i ? 94 : -94, 700, 1, 1] } })),
  { job: 1, html: '<div class="job"></div>', ...at(1, [0, 0, 1], [0, 0, 1]) },
  ...Array.from({ length: 6 }, (_, i) => ({ html: night(i !== 3), d: { 1: [(i - 2.5) * 205, -1000, .33, 1], 2: [(i - 2.5) * 205, -205, .33, 1], 3: [(i - 2.5) * 205, -1000, .33, 1] }, m: { 1: [grid(i)[0] * 112, -900 + grid(i)[1] * 150, .2, 1], 2: [grid(i)[0] * 112, -272 + grid(i)[1] * 150, .2, 1], 3: [grid(i)[0] * 112, -900 + grid(i)[1] * 150, .2, 1] } })),
  ...[-1, 1].map((s) => ({ html: img(A + `sketch-${s < 0 ? "l" : "r"}.webp`, "shelf"), side: s,
    d: { 2: [s * 260, 0, 1, 1], 3: [s < 0 ? 70 : -60, 0, 1, 1], 4: [s * 50, 0, 1, 1], 5: [s * 300, 0, 1, 1], 6: [s * 90, 0, 1, 1], 7: [s * 300, 0, 1, 1], 8: [s * 90, 0, 1, 1], 9: [s * 90, 0, 1, 1], 10: [s * 300, 0, 1, 1] },
    m: { 2: [s * 180, 235, .72, 1], 3: [s < 0 ? -88 : 72, 235, .72, 1], 4: [s * 260, 235, .72, 1] } })),
  { html: long, d: { 2: [-330, 1000, .58, 1, 4], 3: [-330, 0, .58, 1, -3], 4: [-330, -1000, .58, 1, -8] }, m: { 2: [0, 800, .31, 1, 6], 3: [0, 165, .31, 1, 3], 4: [0, -800, .31, 1, -6] } },
  { job: 4, html: '<div class="job"></div>', ...at(4, [0, 0, 1], [0, 0, 1], 900) },
  ...list(5).map((l, i) => ({ html: `<div class="try${i === 3 ? " won" : ""}"><div class="mini">${minis[i]}</div>${fact(l)}</div>`, ...at(5, [(i - 1.5) * 370, 130, 1], [i % 2 ? 92 : -92, i > 1 ? 255 : 20, .52]) })),
  { job: 6, html: '<div class="job"></div>', ...at(6, [0, 74, .86], [0, 48, 1]) },
  { html: split, ...at(7, [0, 180, 1], [0, 110, 1]) },
  { html: why, ...at(8, [0, 130, 1], [0, 95, 1]) },
  { html: ask, ...at(9, [-315, 150, 1], [0, 0, .6]) },
  { html: boss, ...at(9, [315, 150, 1], [0, 232, .6]) },
  ...list(10).map((l, i) => ({ html: gain(l), ...at(10, [(i - 1) * 440, 50, 1], [0, i * 160 - 138, 1]) })),
];
// What moves inside each job, one pose per press
const hold = (...runs) => runs.flatMap(([n, p]) => Array(n).fill(p)), IN = { k: 1 };
const JOBS = {
  1: [
    { html: todo, d: hold([8, [-400, 75, 1, 1]]), m: hold([8, [0, 208, 1, 1]]) },
    { html: slip, d: hold([1, [360, -30, .92, 1]], [4, [360, 205, .92, 1]], [3, [360, 1000, .92, 1, 7]]), m: hold([1, [0, -150, .4, 1]], [4, [0, -50, .4, 1]], [3, [0, 800, .4, 1, 7]]) },
    { html: first, d: hold([1, [360, 0, 1, 1]], [1, [360, -75, 1, 1]], [1, [360, -75, 1, 1, 0, IN]], [5, [360, -1000, 1, 1, -5, IN]]), m: hold([1, [0, -150, .44, 1]], [1, [0, -180, .44, 1]], [1, [0, -180, .44, 1, 0, IN]], [5, [0, -800, .44, 1, -5, IN]]) },
    { html: second, d: hold([3, [1500, -75, 1, 1]], [2, [360, -75, 1, 1]], [1, [360, 0, 1, 1, 0, IN]], [2, [360, 0, 1, 1, 0, { k: 1, d: 1 }]]), m: hold([3, [500, -180, .44, 1]], [2, [0, -180, .44, 1]], [1, [0, -150, .44, 1, 0, IN]], [2, [0, -150, .44, 1, 0, { k: 1, d: 1 }]]) },
    { html: '<div class="beam"></div>', d: hold([3, [360, 150, 1, 0]], [1, [360, 240, 1, 1]], [4, [360, 340, 1, 0]]), m: hold([3, [0, -70, .44, 0]], [1, [0, -32, .44, 1]], [4, [0, 5, .44, 0]]) },
  ],
  4: [{ html: panel, d: hold([3, [0, 130, 1, 1]]), m: hold([3, [0, 60, .97, 1]]) }, { html: sheet(), d: [[-235, 172, 1, 1, -1.5, IN], [-235, 1100, .9, 1, 9, IN], [-235, 172, 1, 1, -1.5]], m: [[0, 130, .66, 1, -2, IN], [0, 900, .66, 1, 10, IN], [0, 130, .66, 1, -2]] }],
  6: [{ html: path, d: hold([6, [0, -406, 1, 1]]), m: hold([6, [0, -335, 1, 1]]) }, { html: app, d: hold([6, [0, -60, 1, 1]]), m: hold([6, [0, -62, 1, 1]]) }],
};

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
const quiet = (e) => { if (e.matches("button, input")) return; if (e.querySelector("button, input")) [...e.children].forEach(quiet); else e.ariaHidden = "true"; };
const element = (html) => { const e = document.createElement("div"); e.className = "el"; e.innerHTML = html; return e; };

let phone, k, W, foot, parts, words, unit, place = 0;
const next = document.createElement("button");
next.className = "next"; next.ariaLabel = "Next"; next.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 9.500 6 6 6-6"/></svg>';

const jobs = {};
function pose(n) { // show a job after its latest press; CSS does the moving
  jobs[n].e.dataset.q = done[n];
  for (const { e, poses } of jobs[n].inner) { const [x, y, s, o, r = 0, v = {}] = poses[done[n]]; e.style.cssText = `transform:translate(${x}px,${y}px) rotate(${r}deg) scale(${s});opacity:${o};--k:${v.k || 0};--d:${v.d || 0}`; }
  jobs[n].e.querySelectorAll(".todo button").forEach((b, i) => b.classList.toggle("past", i < done[n]));
}
// Two screens answer back without moving on
let sent = 0;
const $ = (q) => pin.querySelector(q);
function rule() {
  const dial = $(".limit input"), v = +dial.value, ok = v < 50, [say, act] = $(".say").children;
  pin.querySelectorAll(".amt").forEach((a, i) => { a.textContent = (i ? "−" : "") + `$${v}.00`; });
  say.textContent = sent === 2 ? "Approved" : sent ? (ok ? "Done. No waiting" : "With your manager") : ok ? "No manager needed" : "Needs a manager";
  act.textContent = ok ? "Apply" : "Send for approval"; act.ariaDisabled = !!sent;
  $(".limit").classList.toggle("over", !ok && sent !== 2); $(".limit").classList.toggle("sent", !!sent); $(".boss").classList.toggle("asked", !ok && sent > 0); $(".boss").classList.toggle("done", sent === 2);
  $(".req button").textContent = sent === 2 ? "Approved" : "Approve";
  dial.style.setProperty("--at", (v - 10) / 90); dial.ariaValueText = `$${v}, ${ok ? "no manager needed" : "needs a manager"}`;
}
const ACTS = {
  undo: (b) => { b.textContent = $(".split").classList.toggle("undone") ? "Redo" : "Undo"; },
  why: (b) => { $(".why").classList.toggle("right", !!b.dataset.ok); $(".why").querySelectorAll("button").forEach((c) => { c.ariaPressed = c === b; }); },
  send: () => { if (!sent) { sent = 1; rule(); } },
  approve: () => { if (sent === 1) { sent = 2; rule(); } },
};

function build() {
  pin.className = "pin" + (phone ? " phone" : ""); pin.replaceChildren(); unit = document.createElement("div"); unit.className = "unit"; pin.append(unit, next);
  parts = THINGS.map((t) => {
    const e = element(t.html); unit.append(e);
    if (t.job) { const inner = JOBS[t.job].map((m) => { const c = element(m.html); e.firstElementChild.append(c); return { e: c, poses: phone ? m.m : m.d }; }); jobs[t.job] = { e: e.firstElementChild, inner }; pose(t.job); }
    quiet(e.firstElementChild);
    const buttons = [...e.querySelectorAll("button")].map((b) => { b.disabled = true; b.onclick = (ev) => press(ev, b); return b; });
    return { e, at: track(phone ? t.m : t.d), side: t.side || 0, foot: t.foot || 0, buttons };
  });
  sent = 0; $(".limit input").oninput = () => { sent = 0; rule(); }; rule(); ACTS.why($(".why button"));
  words = SCENES.map((s, i) => {
    const out = [], w = phone ? s.m : s.d;
    if (w) {
      const e = element(`<div class="word${w.left ? " left" : ""}" aria-hidden="true" style="--w:${w.w}px${w.fs ? `;--fs:${w.fs}px` : ""}"><h2></h2><p></p></div>`), [h, p] = stops[i].children;
      e.querySelector("h2").innerHTML = h.innerHTML; if (p.matches("p")) e.querySelector("p").innerHTML = p.innerHTML; else e.querySelector("p").remove();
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
    for (const b of q.buttons) { const n = +b.dataset.at, live = now === n && (!b.dataset.q || +b.dataset.q === done[n]); if (b.disabled === live) { b.disabled = !live; b.classList.toggle("live", live && !b.dataset.act); } }
  }
  words.forEach((list, n) => { const d = p - n, o = clamp(1 - Math.abs(d) * 3.2); for (const w of list) {
    const y = w.e.style; y.visibility = o ? "" : "hidden"; y.opacity = o; y.transform = `translate(${w.x}px,${w.y - d * 90}px)`; if (w.b) w.b.disabled = n !== now; } });
  next.hidden = !!SCENES[now].push || done[now] < LEN[now];
  for (const n in done) if (done[n] && Math.abs(p - n) > .98) { done[n] = 0; pose(n); } // ready to be done again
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
  const from = scrollY, to = top() + target * page(), t0 = performance.now(), ms = calm.matches ? 0 : 1100;
  if (!ms) { scrollTo({ top: to, behavior: "instant" }); paint(); then?.(); return; }
  root.classList.add("moving"); // snapping would fight the animation
  const tick = (now) => { const t = clamp((now - t0) / ms); scrollTo({ top: mix(from, to, t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), behavior: "instant" }); if (t < 1) moving = requestAnimationFrame(tick); else { stop(); paint(); then?.(); } };
  moving = requestAnimationFrame(tick);
}
const step1 = (d) => (moving ? target : Math.round(here())) + d;
const focusNext = () => [next, ...pin.querySelectorAll("button:not(:disabled)")].find((c) => !c.hidden && getComputedStyle(c).visibility === "visible")?.focus({ preventScroll: true });
let after = 0;
// One press of a job. The last old step sends the reader on; the last new one leaves the result to look at.
function work(n, byKey) {
  done[n]++; pose(n); pin.classList.add("warm"); draw(calm.matches ? place : here()); if (byKey) setTimeout(focusNext, 60);
  if (n === 4) setTimeout(() => { if (done[4] === 1) { done[4] = 2; pose(4); } }, 1250); // reopened, and blank
  clearTimeout(after); after = setTimeout(() => { pin.classList.remove("warm"); if (n < 6 && done[n] >= LEN[n] && Math.round(here()) === n) go(n + 1, () => byKey && focusNext()); }, n === 4 ? 3000 : done[n] === LEN[n] ? 750 : 450);
}
function press(ev, b) {
  if (moving && Math.round(here()) !== target) return; // a second click on the way out
  if (b.dataset.act) return ACTS[b.dataset.act](b);
  const byKey = ev.detail === 0; // someone on a keyboard keeps their place: focus moves to the next thing to press
  if (b.dataset.q) { if (b.dataset.q === "2" && b.dataset.at === "6") jobs[6].e.querySelectorAll(".grid button").forEach((c) => c.classList.toggle("chosen", c === b)); return work(+b.dataset.at, byKey); }
  go(step1(1), () => byKey && focusNext());
}
next.onclick = (ev) => press(ev, next);
addEventListener("touchstart", () => moving && stop(), { passive: true });
// A wheel notch is too small to get past the snapping by itself, so one notch or one trackpad flick moves one screen.
let rolled = 0, lastRoll = 0, lastSize = 0, turned = 0;
addEventListener("wheel", (e) => {
  const d = e.deltaY * (e.deltaMode ? 40 : 1), p = here(), now = performance.now();
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(d)) return;
  if (!moving && p > N - .02 && (d > 0 || p > N + .02)) return; // the ending scrolls like any page
  e.preventDefault();
  if (moving && target === (d > 0 ? N : 0)) return; // already on the way to the end
  const fresh = now - lastRoll > 160, size = Math.abs(d), again = now - turned > 650 && (size >= 100 || size > lastSize * 1.3);
  if (fresh) { rolled = 0; turned = 0; }
  lastRoll = now; lastSize = size;
  if (turned && !again) return; // what's left of the same flick
  rolled += d;
  if (Math.abs(rolled) >= 24) { go(step1(Math.sign(rolled))); rolled = 0; turned = now; }
}, { passive: false });
addEventListener("keydown", (e) => {
  const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (!d || e.altKey || e.ctrlKey || e.metaKey || here() > N - .5 || e.target.matches("input") || (e.key === " " && e.target.closest("button, a"))) return;
  e.preventDefault();
  const n = Math.round(here()); if (d > 0 && !moving && !e.shiftKey && done[n] < LEN[n]) return work(n); // the arrow does the next step, too
  go(step1(e.key === " " && e.shiftKey ? -1 : d));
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
