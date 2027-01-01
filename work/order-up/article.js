// The long version. Each .act is a picture from the story: it holds its first beat until it is well in view, then plays to its last.
import { stage, mix, clamp, ease } from "/work/order-up/stage.js";
const calm = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width: 700px)"), TURN = 850;
const svg = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="15"/><circle class="arc" cx="22" cy="22" r="15" pathLength="1"/><path class="i-pause" d="M19 17.5v9M25 17.5v9"/><path class="i-play" d="M19.3 16.8v10.4l8.2-5.2z"/><path class="i-again" d="M26.6 19.4a5.3 5.3 0 1 0 .7 3.4M27.3 16.2v3.6h-3.6"/></svg>';

function act(fig) {
  const pin = fig.firstElementChild, from = +fig.dataset.from, to = +fig.dataset.to, given = (fig.dataset.holds || "").split(" ").map(Number);
  const holds = Array.from({ length: to - from }, (_, i) => given[i] || 900), all = holds.reduce((t, h) => t + h + TURN, 0), play = stage(pin, { range: [from, to] });
  let clock = 0, raf = 0, paused = false, started = false, then = 0, wide = 0;
  const reached = () => {
    if (calm.matches || clock >= all) return to;
    let t = clock, at = from;
    for (const h of holds) { if (t < h) return at; t -= h; if (t < TURN) return at + t / TURN; t -= TURN; at++; }
    return to;
  };
  const paint = () => { play.draw(reached()); btn?.style.setProperty("--t", all ? clock / all : 0); };
  let btn = null;
  if (all && !calm.matches) {
    const bar = document.createElement("div"); bar.className = "turner"; bar.innerHTML = `<button type="button" class="play">${svg}</button>`; fig.append(bar); btn = bar.firstElementChild;
    btn.addEventListener("click", () => { started = true; if (!paused && clock >= all) return rewind(); paused = !paused; paused ? halt() : run(); label(); });
  }
  const label = () => { if (!btn) return; const is = paused || !started ? "play" : clock >= all ? "again" : "pause"; btn.dataset.is = is; btn.ariaLabel = { play: "Play this picture", again: "Play this picture again", pause: "Pause this picture" }[is]; };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  function run() {
    halt(); if (paused || clock >= all || calm.matches) return label(); then = performance.now(); label();
    const tick = (now) => { clock = Math.min(all, clock + Math.min(50, Math.max(0, now - then))); then = now; paint(); if (clock < all) raf = requestAnimationFrame(tick); else { raf = 0; label(); } };
    raf = requestAnimationFrame(tick);
  }
  function rewind() {
    halt(); const t0 = performance.now(), ms = 260 + (to - from) * 60;
    const tick = (now) => { const t = clamp((now - t0) / ms); clock = all * (1 - ease(t)); paint(); if (t < 1) raf = requestAnimationFrame(tick); else run(); };
    raf = requestAnimationFrame(tick);
  }
  const fit = () => {
    const w = fig.clientWidth; if (!w || w === wide) return; wide = w;
    const [vw, vh, cx, cy] = (small.matches ? fig.dataset.m : fig.dataset.d).split(" ").map(Number), k = w / vw;
    play.fit({ phone: small.matches, k, W: small.matches ? 400 : 1600, H: small.matches ? 800 : 900, left: w / 2 - cx * k, top: (vh / 2 - cy) * k }); paint();
  };
  new ResizeObserver(fit).observe(fig); fit(); label(); document.fonts?.ready.then(() => { wide = 0; fit(); });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !paused) { started = true; run(); } else if (!e.isIntersecting && raf) halt();
  }, { rootMargin: "-22% 0px -30% 0px", threshold: .35 }).observe(fig);
}
// A picture is set up a little before the reader gets to it
const near = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { near.unobserve(e.target); act(e.target); } }, { rootMargin: "900px 0px" });
document.querySelectorAll(".act").forEach((f) => near.observe(f));
