// The slideshow. It turns with the scroll, the arrow keys, a sideways swipe or the buttons. The words live in index.html:
// every <p> is a panel, and every [data-b] in it is a beat. The reader turns the panels; each panel plays its own beats.
import { stage, b, mix, clamp, ease } from "/work/order-up/stage.js";
const story = document.querySelector("#story"), pin = story.querySelector(".pin"), leaves = [...pin.querySelectorAll(".leaf")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const { draw, redo, fit: fitStage } = stage(pin, { leaves });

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
  back.ariaLabel = "Previous panel"; next.ariaLabel = on === LAST ? "To the end" : "Next panel"; mid.ariaLabel = { pause: "Pause this panel", play: "Play this panel", again: "Play this panel again", none: "Nothing to play on this panel" }[state];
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
  const phone = w / h < .85, c = phone ? Math.max(0, h - (h - 74) / .95) : Math.max(0, h - (h - 70) / .985); // room for the controls under the lowest thing on stage
  const k = phone ? Math.min(w / 400, (h - c) / 800) : Math.min(w / 1600, (h - c) / 900); pin.style.setProperty("--bar", `${c}px`); fitStage({ phone, k, W: w / k, H: (h + c) / k });
  if (inside && was) scrollTo({ top: story.offsetTop + at * beat(), behavior: "instant" });
  const first = !was; was = key; rest = Math.round(Math.max(0, Math.min(LAST, here()))); first ? arrive(rest) : paint();
}
new ResizeObserver(fit).observe(pin); fit();
document.fonts?.ready.then(() => { redo(); paint(); });
