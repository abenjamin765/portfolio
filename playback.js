// The active slide (or visible article) owns its playback. Never run two
// adjacent editorial scenes at once. A user replay takes priority over the queue.
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
let release = () => {};
export function playVisible(root) {
  release();
  const shots = [...root.querySelectorAll("[data-clip],[data-times]")];
  if (!shots.length) return;
  const waiting = new Set(),
    states = new Map();
  let active,
    closed = false;
  function draw(el, playing, initial = false) {
    const state = states.get(el);
    state.stop?.();
    let alive = true,
      timer,
      unmount;
    state.stop = () => {
      alive = false;
      clearTimeout(timer);
      unmount?.();
    };
    const button = state.btn;
    const label = (name) => {
      button.dataset.state = name;
      button.querySelector("span").textContent =
        (name === "stop" ? "Stop" : name === "play" ? "Play" : "Replay") +
        (el.closest(".cut") ? "" : " interaction");
      const title = el.closest(".moment")?.querySelector("h3")?.textContent;
      button.setAttribute(
        "aria-label",
        title
          ? button.textContent.trim() + ": " + title
          : button.textContent.trim()
      );
    };
    label(playing ? "stop" : initial ? "play" : "replay");
    const done = () => {
      if (!alive) return;
      label("replay");
      active = null;
      next();
    };
    if (el.dataset.clip) {
      import("/assets/film.js").then(({ mount }) => {
        if (alive) unmount = mount(el, el.dataset.clip, playing, done);
      });
    } else {
      const delays = el.dataset.times.split(",").map(Number);
      const step = (i) => {
        el.dataset.frame = i;
        if (i < delays.length) timer = setTimeout(() => step(i + 1), delays[i]);
        else if (playing) timer = setTimeout(done, 500);
      };
      if (playing) step(0);
      else el.dataset.frame = delays.length;
    }
  }
  function start(el) {
    active = el;
    waiting.delete(el);
    states.get(el).played = true;
    draw(el, true);
  }
  function next() {
    if (closed || active || reduce.matches || document.hidden) return;
    const el = waiting.values().next().value;
    if (el) start(el);
  }
  function finish() {
    if (active) {
      draw(active, false);
      active = null;
    }
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (closed) return;
      for (const entry of entries) {
        const el = entry.target,
          state = states.get(el);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.24) {
          if (!state.played) waiting.add(el);
        } else {
          waiting.delete(el);
          if (active === el && !entry.isIntersecting) finish();
        }
      }
      next();
    },
    { threshold: [0, 0.24] }
  );
  for (const el of shots) {
    const btn = el.closest(".cut,.shot").querySelector(".replay");
    states.set(el, { btn, played: false });
    draw(el, false, true);
    io.observe(el);
    btn.onclick = () => {
      const wasPlaying = active === el;
      finish();
      if (wasPlaying) {
        next();
        return;
      }
      // The control below a tall demo can be visible while its first step is offscreen.
      const shot = el.closest(".shot");
      if (shot) {
        const bounds = shot.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > innerHeight)
          shot.scrollIntoView({ block: "center", behavior: "instant" });
      }
      start(el);
    };
    if (el.querySelector(".values")) {
      const inputs = Array.from(el.querySelectorAll("input"));
      const phrases = el.querySelectorAll(".phrases span");
      const apply = (i = -1) => {
        const n = i < 0 ? 10 : Number(inputs[i].value);
        const invalid =
          i >= 0 &&
          (!/^\d*\.?\d+$/.test(inputs[i].value) || n > (i === 0 ? 100 : 50));
        if (i >= 0) inputs[i].setAttribute("aria-invalid", String(invalid));
        if (invalid) return;
        const cents = Math.round(n * (i === 0 ? 50 : 100));
        const saved = i === 2 ? 5000 - cents : cents;
        const values = [
          String(saved / 50),
          (saved / 100).toFixed(2),
          ((5000 - saved) / 100).toFixed(2),
        ];
        inputs.forEach((input, j) => {
          if (i !== j) {
            input.value = values[j];
            input.removeAttribute("aria-invalid");
          }
        });
        if (i >= 0) el.dataset.frame = i + 1;
        const words = [
          values[0] + "% off",
          "$" + values[1].replace(/\.00$/, "") + " off",
          "Make it $" + values[2].replace(/\.00$/, ""),
        ];
        phrases.forEach((s, j) => (s.textContent = words[j]));
      };
      apply();
      inputs.forEach((field, i) => {
        field.onfocus = () => {
          waiting.delete(el);
          states.get(el).played = true;
          if (active === el) finish();
          el.dataset.frame = i + 1;
          field.select();
        };
        field.oninput = () => apply(i);
        field.onblur = () => {
          if (field.getAttribute("aria-invalid") === "true") apply((i + 1) % 3);
          else if (i) field.value = Number(field.value).toFixed(2);
          next();
        };
      });
      btn.onclick = () => {
        const wasPlaying = active === el;
        finish();
        if (!wasPlaying) {
          apply();
          start(el);
        } else next();
      };
    }
  }
  const reset = () => playVisible(root);
  reduce.addEventListener("change", reset);
  document.addEventListener("visibilitychange", next);
  release = () => {
    closed = true;
    io.disconnect();
    reduce.removeEventListener("change", reset);
    document.removeEventListener("visibilitychange", next);
    for (const { btn, stop } of states.values()) {
      stop();
      btn.onclick = null;
    }
    release = () => {};
  };
}
