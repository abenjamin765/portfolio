// The home page: a pile of project cards, or all of them in a grid. The cards themselves are in index.html,
// written by scripts/build-home.mjs; acts.js holds each card's entry and exit.
{
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const body = document.body, box = $("#cards"), panel = $("#projects");
const all = $$(".card", box), cards = all.filter((c) => !c.classList.contains("extra")), N = cards.length;
const pile = cards.map((c) => ({ id: c.id.slice(2), brand: c.dataset.brand, title: c.dataset.title }));

// ---- Size: the card takes the height the window leaves it, and scenes scale with the picture.
let view = "stack";
const scale = () => all.forEach((c) => { const v = $(".visual", c); if (v.clientWidth) c.style.setProperty("--z", v.clientWidth / 368); });
const measure = () => {
  const W = document.documentElement.clientWidth, H = innerHeight, root = document.documentElement.style;
  root.setProperty("--w", Math.min(386, W - (W < 375 ? 48 : 64)) + "px");
  // On short screens the whole card shrinks a little so the buttons stay in view.
  const short = H < 780, card = 322 / 368 * Math.min(386, W - (W < 375 ? 48 : 64)) + (short ? 212 : 244);
  root.setProperty("--fit", W < 600 ? Math.max(.84, Math.min(1, (H - (short ? 146 : 162)) / card)) : W < 900 ? 1 : Math.max(.78, Math.min(1, (H - (H < 740 ? 100 : 190)) / 584)));
  scale();
};
new ResizeObserver(measure).observe(document.documentElement);
addEventListener("resize", measure);

// ---- The pile
let at = 0;
const mod = (n) => ((n % N) + N) % N;
const slot = (i) => { const d = mod(i - at); return d > N / 2 ? d - N : d; };
const rest = (s) => s === 0 ? "translate(0px, 0px) rotate(0deg)" : s === 1 ? "translate(20px, 4px) rotate(4.500deg)" : s === -1 ? "translate(-20px, 6px) rotate(-4.500deg)" : "translate(0px, 8px) rotate(0deg) scale(.97)";
const level = (s) => s === 0 ? 5 : s === 1 ? 3 : s === -1 ? 2 : 1;
const settle = () => {
  body.dataset.at = view === "stack" ? pile[at].id : "";
  cards.forEach((c, i) => {
    const s = slot(i), grid = view === "grid";
    c.style.transform = grid ? "" : rest(s); c.style.zIndex = grid ? "" : level(s);
    c.classList.toggle("front", s === 0); c.classList.toggle("sizer", s === 0); c.classList.toggle("near", Math.abs(s) === 1);
    c.inert = !grid && s !== 0;
  });
};
// The address remembers the card, so coming back from a case study lands on the card you left
const named = () => pile.findIndex((p) => "#" + p.id === location.hash);
const keep = () => { try { history.replaceState(null, "", view === "grid" ? "#work" : at ? "#" + pile[at].id : location.pathname + location.search); } catch { /* Safari limits how often this can be called */ } };
// Only the first card's background loads with the page; the rest follow once it's up
const sketch = (i) => $$(`[data-bg="${pile[i].id}"] img[data-src]`).forEach((n) => { n.src = n.dataset.src; n.removeAttribute("data-src"); });

// ---- Motion. Projects with an act in acts.js get their own entry and exit; the rest share a simple pop.
const act = (i, part, dir, wait) => {
  const c = cards[i], script = ACTS[pile[i].id];
  if (!script || calm.matches || view !== "stack") return;
  const jobs = [];
  script[part]((q, frames, o) => $$(q, c).forEach((el) => {
    // An exit starts from wherever the entry had got to, so leaving early never jumps
    const now = getComputedStyle(el), first = { ...frames[0] };
    if (part === "exit") { if (first.transform) first.transform = now.transform; if ("opacity" in first) first.opacity = now.opacity; if (frames.length > 2 && now.opacity < .1) return; }
    jobs.push([el, [first, ...frames.slice(1)], { fill: part === "enter" ? "backwards" : "none", ...o, delay: wait + (o.delay || 0) }]);
  }), c, dir);
  halt(c);
  jobs.forEach(([el, frames, o]) => (el.animate(frames, o).id = "act"));
};
const halt = (c) => c.getAnimations({ subtree: true }).forEach((a) => a.id === "act" && a.cancel());
cards.forEach((c, i) => c.classList.toggle("acted", pile[i].id in ACTS));

// ---- Backgrounds pan with the cards. Each drawing smears as it picks up speed and sharpens as it lands.
const pan = (from, to, dir) => {
  const x = innerWidth * .2 * dir, at0 = (n, k) => getComputedStyle(n)[k];
  const plan = (id, jobs) => {
    const el = $(`[data-bg="${id}"]`); if (!el) return [];
    return [[[el], jobs[0]], [$$("b", el), jobs[1]], [$$("b>img:first-child", el), jobs[2]], [$$(".streak", el), jobs[3]]].flatMap(([list, f]) => list.map((n) => [n, f(n)]));
  };
  const back = $(`[data-bg="${to}"]`), seen = !!back && back.getAnimations().some((a) => a.id === "pan") && at0(back, "opacity") > .05;
  const jobs = [
    // The old one speeds up and smears. It starts from wherever it is, so pressing fast never jumps
    ...plan(from, [
      (n) => [{ opacity: at0(n, "opacity") }, { opacity: 1, offset: .3 }, { opacity: 0, offset: .62 }, { opacity: 0 }],
      (n) => [{ transform: at0(n, "transform"), easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translateX(${-x}px)`, offset: .62 }, { transform: `translateX(${-x}px)` }],
      (n) => [{ opacity: at0(n, "opacity"), easing: "ease-in" }, { opacity: 0, offset: .26 }, { opacity: 0 }],
      (n) => [{ opacity: at0(n, "opacity"), easing: "ease-out" }, { opacity: 1, offset: .2 }, { opacity: 1 }]]),
    // The new one arrives already smeared, slows down and comes into focus. If it was still leaving, it turns back from there
    ...plan(to, [
      (n) => seen ? [{ opacity: at0(n, "opacity") }, { opacity: 1, offset: .4 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 0, offset: .2 }, { opacity: 1, offset: .5 }, { opacity: 1 }],
      (n) => seen ? [{ transform: at0(n, "transform"), easing: "cubic-bezier(.3,.3,.2,1)" }, { transform: "translateX(0px)" }] : [{ transform: `translateX(${x * 1.3}px)` }, { transform: `translateX(${x * 1.3}px)`, offset: .2, easing: "cubic-bezier(.12,.6,.2,1)" }, { transform: "translateX(0px)" }],
      (n) => [{ opacity: seen ? at0(n, "opacity") : 0 }, { opacity: 0, offset: .5, easing: "ease-in-out" }, { opacity: 1, offset: .82 }, { opacity: 1 }],
      (n) => [{ opacity: seen ? at0(n, "opacity") : 1 }, { opacity: 1, offset: .56, easing: "ease-in-out" }, { opacity: 0, offset: .9 }, { opacity: 0 }]])];
  jobs.forEach(([n]) => n.getAnimations().forEach((a) => a.id === "pan" && a.cancel()));
  jobs.forEach(([n, k]) => (n.animate(k, { duration: 920 }).id = "pan"));
};

// While a card is dragged or leaving, whatever peeks out from behind it stays tucked in
const hold = (i, on) => cards[i].classList.toggle("held", on);
const go = (dir) => {
  if (view !== "stack") return;
  const from = cards.map((c) => getComputedStyle(c).transform), was = cards.map((_, i) => slot(i));
  cards.forEach((c) => c.getAnimations().forEach((a) => a.id === "deal" && a.cancel()));
  cards.forEach((c) => (c.style.translate = "")); // a card nudged by the pointer goes back in line, also when the arrow keys are used
  const left = at; at = mod(at + dir);
  hold(left, true); hold(at, false); act(left, "exit", dir, 0); settle(); sketch(at); keep();
  $("#say").textContent = `${pile[at].brand}: ${pile[at].title}`;
  if (calm.matches) return;
  const w = box.clientWidth;
  cards.forEach((c, i) => {
    const s = slot(i), deal = (k, o) => { const a = c.animate(k, o); a.id = "deal"; };
    if (was[i] === 0) { // the top card swings out and tucks under
      deal([{ transform: from[i], easing: "cubic-bezier(.3,.1,.4,1)" }, { transform: `translate(${-dir * w * .6}px, -8px) rotate(${-dir * 9}deg)`, offset: .44, easing: "cubic-bezier(.45,0,.2,1)" }, { transform: rest(s) }], 860);
      deal([{ zIndex: 6 }, { zIndex: 6, offset: .43 }, { zIndex: level(s), offset: .44 }, { zIndex: level(s) }], 860);
    } else if (s === 0) { // the next one leans the other way, then lands
      deal([{ transform: from[i], easing: "cubic-bezier(.3,.1,.4,1)" }, { transform: `translate(${dir * w * .2}px, -4px) rotate(${dir * 6}deg)`, offset: .36, easing: "cubic-bezier(.3,0,.15,1)" }, { transform: rest(0) }], 860);
      deal([{ zIndex: 4 }, { zIndex: 4, offset: .43 }, { zIndex: 5, offset: .44 }, { zIndex: 5 }], 860);
    } else deal([{ transform: from[i] }, { transform: rest(s) }], { duration: 680, easing: "cubic-bezier(.3,.1,.2,1)" });
  });
  pan(pile[left].id, pile[at].id, dir);
  act(at, "enter", dir, 460);
};
$("#prev").onclick = () => go(-1);
$("#next").onclick = () => go(1);
// Pointing at a name nudges its card out of the pile
for (const [id, d] of [["#prev", -1], ["#next", 1]]) for (const [ev, on] of [["pointerenter", 1], ["pointerleave", 0]]) $(id).addEventListener(ev, (e) => {
  if (e.pointerType !== "mouse" || view !== "stack") return;
  const c = cards[mod(at + d)]; if (!c.getAnimations().some((a) => a.id === "deal")) c.style.transition = "translate .45s var(--ease)"; cards.forEach((x) => (x.style.translate = "")); if (on) c.style.translate = `${d * 34}px 0`;
});

addEventListener("keydown", (e) => {
  if ($("#show").open || e.metaKey || e.ctrlKey || e.altKey) return;
  const r = panel.getBoundingClientRect(); if (r.top > innerHeight * .6) return; // the arrows belong to the stack, so they wait until it is in view
  if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
});
// Drag or swipe the top card
let drag = null, moved = false;
box.addEventListener("pointerdown", (e) => {
  moved = false;
  if (view !== "stack" || e.button || !e.target.closest(".front")) return;
  drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, c: cards[at], id: e.pointerId };
});
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!moved) { if (Math.abs(dx) < 8) return; moved = true; hold(at, true); drag.c.setPointerCapture(e.pointerId); drag.c.getAnimations().forEach((a) => a.id === "deal" && a.cancel()); }
  drag.c.style.transform = `translate(${dx}px, ${Math.abs(dx) * -.02}px) rotate(${dx * .025}deg)`;
});
const drop = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { c, x, t } = drag; drag = null;
  if (!moved) return;
  const dx = e.clientX - x, fast = Math.abs(dx) / Math.max(1, e.timeStamp - t) > .5 && Math.abs(dx) > 30;
  if (e.type === "pointerup" && (Math.abs(dx) > 90 || fast)) go(dx < 0 ? 1 : -1);
  else { hold(at, false); const f = c.style.transform; c.style.transform = rest(0); if (!calm.matches) c.animate([{ transform: f }, { transform: rest(0) }], { duration: 420, easing: "cubic-bezier(.2,1.200,.3,1)" }).id = "deal"; }
};
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
box.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
box.addEventListener("dragstart", (e) => e.preventDefault());
// Two-finger swipe on a trackpad: one card per gesture
let pull = 0, quiet = 0, spent = false;
panel.addEventListener("wheel", (e) => {
  if (view !== "stack" || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault(); clearTimeout(quiet); quiet = setTimeout(() => { pull = 0; spent = false; }, 140);
  pull += e.deltaX; if (!spent && Math.abs(pull) > 50) { spent = true; go(pull > 0 ? 1 : -1); }
}, { passive: false });

// ---- Stack or grid, and card size
const press = () => { for (const [id, on] of [["#v-stack", view === "stack"], ["#v-grid", view === "grid"]]) $(id).setAttribute("aria-pressed", on); };
const change = (fn) => {
  const swap = () => { cards.forEach(halt); fn(); body.classList.toggle("stack", view === "stack"); body.classList.toggle("grid", view === "grid"); settle(); measure(); press(); keep(); };
  if (!document.startViewTransition || calm.matches) return swap();
  const name = (on) => all.forEach((c) => (c.style.viewTransitionName = on && c.offsetParent !== null ? c.id : ""));
  name(true);
  const t = document.startViewTransition(() => { swap(); name(true); });
  t.finished.finally(() => name(false));
};
const reach = () => panel.scrollIntoView({ behavior: "instant", block: "start" });
const show = (v) => { if (v !== view) change(() => { view = v; reach(); }); };
$("#v-stack").onclick = () => show("stack");
$("#v-grid").onclick = () => show("grid");
// Other pages link to /#work for every project, and to /#indeed and so on for one card
addEventListener("hashchange", () => {
  const i = named();
  if (i < 0 && location.hash !== "#work") return;
  reach();
  if (i >= 0 && view === "stack" && i !== at) { cards.forEach(halt); at = i; settle(); sketch(at); act(at, "enter", 1, 150); }
  else { if (i >= 0) at = i; show(i < 0 ? "grid" : "stack"); }
});

// ---- Slideshow
const dlg = $("#show"), reel = $(".reel"), [back, fwd] = $$(".ar"), dots = $(".dots");
const page = () => Math.round(reel.scrollLeft / reel.clientWidth);
let goal = 0;
const turn = (n) => { goal = Math.max(0, Math.min(dots.children.length - 1, n)); reel.scrollTo({ left: goal * reel.clientWidth, behavior: calm.matches ? "auto" : "smooth" }); };
reel.addEventListener("scrollend", () => (goal = page()));
const mark = () => { const n = page(); $$("i", dots).forEach((d, i) => d.classList.toggle("on", i === n)); back.setAttribute("aria-disabled", n === 0); fwd.setAttribute("aria-disabled", n === dots.children.length - 1); dlg.classList.toggle("dim", reel.children[n]?.classList.contains("huge")); };
box.addEventListener("click", (e) => {
  const b = e.target.closest("[data-show]"); if (!b) return;
  const c = b.closest(".card"), t = $("template", c).content;
  dlg.style.cssText = ["--tint", "--chip", "--ink2"].map((k) => `${k}:${c.style.getPropertyValue(k)}`).join(";");
  $("header b", dlg).textContent = c.dataset.brand; $("header span", dlg).textContent = c.dataset.title;
  reel.replaceChildren(t.cloneNode(true)); dots.innerHTML = "<i></i>".repeat(reel.children.length);
  dlg.showModal(); reel.scrollLeft = 0; goal = 0; fwd.focus({ focusVisible: false }); mark();
});
reel.addEventListener("scroll", mark, { passive: true });
back.onclick = () => turn(goal - 1); fwd.onclick = () => turn(goal + 1); $(".x").onclick = () => dlg.close();
dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); turn(goal + (e.key === "ArrowRight" ? 1 : -1)); } });

if (location.hash === "#work") view = "grid"; else at = Math.max(0, named());
sketch(at); settle(); measure(); press();
// A link to a card or to all the work lands on the panel, not on the opening
if (location.hash === "#work" || named() >= 0) reach();
// The first card plays once it is on screen. Until then it holds its first frame
act(at, "enter", 1, 250);
const first = cards[at].getAnimations({ subtree: true }).filter((a) => a.id === "act");
first.forEach((a) => a.pause());
const look = (el, share, fn) => new IntersectionObserver((list, o) => { if (list[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: share }).observe(el);
look(box, .5, () => first.forEach((a) => a.playState === "paused" && a.play()));
$$(".h-tile").forEach((t) => look(t, .35, () => t.classList.add("seen")));
document.fonts.ready.then(measure);
const others = () => cards.forEach((_, i) => sketch(i));
if (document.readyState === "complete") others(); else addEventListener("load", others, { once: true });
}
