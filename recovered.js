// Step through the two captured states of Orbit's invitation flow.
const controls = document.querySelector(".orbit-steps");
const frames = document.querySelector(".orbit-frames");
if (controls && frames) {
  const buttons = [...controls.querySelectorAll("button")];
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(index === i));
    });
    frames.dataset.step = index;
  }
  buttons.forEach((button, i) => button.onclick = () => select(i));
  select(0);
  controls.hidden = false;
}

// Films: load and play only while on screen, and never with reduced motion (the poster stays).
const films = document.querySelectorAll(".film video");
if (films.length) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const seen = new Set();
  const sync = (v) => seen.has(v) && !calm.matches ? v.play().catch(() => {}) : v.pause();
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
    seen[e.isIntersecting ? "add" : "delete"](e.target);
    sync(e.target);
  }), { threshold: 0.4 });
  films.forEach((v) => watch.observe(v));
  calm.addEventListener("change", () => films.forEach(sync));
}
