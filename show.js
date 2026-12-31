// Shared behaviour for the home page and the case stories.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Scenes are drawn at one size and scaled to their column, so type and spacing keep their proportions.
const fit = (stage) => {
  const s = stage.firstElementChild;
  const k = stage.clientWidth / s.offsetWidth;
  s.style.setProperty("--k", k);
  stage.style.height = s.offsetHeight * k + "px";
};
const sized = new ResizeObserver((list) => list.forEach((e) => fit(e.target)));
document.querySelectorAll(".stage").forEach((s) => { fit(s); sized.observe(s); });

// Things below the first screen settle into place once.
if (!calm) {
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".spread h2, .spread .lead, .show, .tile").forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight || el.closest(".photo")) return;
    el.classList.add("rise");
    io.observe(el);
  });
}

// The seven steps darken one by one as they are read.
const steps = document.querySelectorAll(".steps7 li");
if (steps.length) {
  if (calm) steps.forEach((s) => s.classList.add("on"));
  else {
    const read = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && e.target.classList.add("on")), { rootMargin: "0px 0px -38% 0px" });
    steps.forEach((s) => read.observe(s));
  }
}

// Three ways to say the same price: edit any one and the other two follow.
const ways = document.querySelector(".ways");
if (ways) {
  const base = 50, [pct, off, now] = ways.querySelectorAll("input");
  const tidy = (n) => String(Math.round(n * 100) / 100);
  ways.addEventListener("input", ({ target }) => {
    const v = Math.max(0, Number(target.value) || 0);
    const cut = Math.min(base, target === pct ? base * v / 100 : target === off ? v : Math.max(0, base - v));
    if (target !== pct) pct.value = tidy(cut / base * 100);
    if (target !== off) off.value = tidy(cut);
    if (target !== now) now.value = tidy(base - cut);
    for (const i of [pct, off, now]) i.parentElement.dataset.v = i.value || "0"; // the hidden copy sets the width
  });
}

// The markdown, start to finish. Plays when it is on screen and rests on the result.
const scene = document.querySelector("[data-scene]");
if (scene) {
  const $ = (q) => scene.querySelector(q);
  const cur = $(".cur"), menu = $(".menu"), pop = $(".pop");
  const to = (q) => {
    const k = parseFloat(scene.style.getPropertyValue("--k")) || 1;
    const a = scene.getBoundingClientRect(), b = $(q).getBoundingClientRect();
    cur.style.translate = `${(b.left + b.width / 2 - a.left) / k}px ${(b.top + b.height / 2 - a.top) / k}px`;
  };
  const press = async () => { cur.classList.add("down"); await wait(170); cur.classList.remove("down"); };
  const reset = () => { scene.classList.remove("done", "typed"); menu.classList.remove("open"); pop.classList.remove("open"); };
  let run = 0;
  const play = async () => {
    const id = ++run, on = () => id === run;
    const go = async (ms) => { await wait(ms); if (!on()) throw 0; };
    try {
      while (on()) {
        reset(); to(".sum .tot"); await go(500);
        cur.style.opacity = 1; to(".line .dots"); await go(1000);
        await press(); menu.classList.add("open"); await go(500);
        to(".menu span"); await go(900);
        await press(); menu.classList.remove("open"); pop.classList.add("open"); await go(600);
        to(".three > div"); await go(900);
        await press(); $(".three > div").classList.add("hot"); await go(350);
        scene.classList.add("typed"); await go(1300);
        to(".pop .btn"); await go(950);
        await press(); $(".three > div").classList.remove("hot"); pop.classList.remove("open"); await go(200);
        scene.classList.add("done"); await go(500); cur.style.opacity = 0; await go(5200);
      }
    } catch { /* scrolled away */ }
  };
  if (calm) scene.classList.add("done", "typed");
  else new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else run++; }, { threshold: .35 }).observe(scene.parentElement);
}
