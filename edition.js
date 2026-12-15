// Each view of a restriction starts with a local pause. Visitor input always wins.
for (const panel of document.querySelectorAll("[data-modes]")) {
  const controls = panel.querySelectorAll("button"),
    outcomes = panel.querySelectorAll(".counter-view b");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer,
    entered = false,
    seen = false;
  function choose(index) {
    panel.classList.toggle("closed", index === 1);
    controls.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(index === i))
    );
    outcomes.forEach(
      (label, i) =>
        (label.textContent =
          index === 1 ? "Unavailable" : i === 1 ? "Paused" : "Available")
    );
    panel.querySelector("p").textContent =
      index === 1
        ? "The store is closed. No orders can be placed."
        : "Pickup and shipping are still available.";
  }
  function cancel() {
    clearTimeout(timer);
    seen = true;
  }
  controls.forEach((button, index) => {
    button.onfocus = cancel;
    button.onclick = () => {
      cancel();
      choose(index);
    };
  });
  motion.addEventListener("change", cancel);
  new IntersectionObserver(
    ([entry]) => {
      clearTimeout(timer);
      if (entry.intersectionRatio < 0.42) {
        entered = false;
        return;
      }
      if (entered || motion.matches) return;
      entered = true;
      if (panel.closest(".slide")) {
        seen = false;
        choose(0);
      }
      if (!seen)
        timer = setTimeout(() => {
          if (!document.hidden && !panel.matches(":focus-within")) {
            choose(1);
            seen = true;
          }
        }, 1950);
    },
    { threshold: [0, 0.42] }
  ).observe(panel);
}
for (const journey of document.querySelectorAll("[data-sequence]")) {
  const tabs = [...journey.querySelectorAll("[data-frame-index]")],
    frames = [...journey.querySelectorAll(".frame")],
    control = journey.querySelector(".loop-toggle"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0,
    playing = !motion.matches,
    visible = false,
    timer;
  function render() {
    clearTimeout(timer);
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-pressed", String(i === active));
      frames[i].hidden = i !== active;
    });
    control.textContent = playing ? "Pause" : active === 3 ? "Replay" : "Play";
    control.setAttribute("aria-label", control.textContent + " product story");
    if (visible && playing && !document.hidden)
      timer = setTimeout(() => {
        if (active === 3) playing = false;
        else active++;
        render();
      }, 4000);
  }
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        active = i;
        playing = false;
        render();
      })
  );
  control.onclick = () => {
    if (!playing && active === 3) active = 0;
    playing = !playing;
    render();
  };
  new IntersectionObserver(
    ([e]) => {
      visible = e.intersectionRatio >= 0.35;
      render();
    },
    { threshold: [0, 0.35] }
  ).observe(journey);
  document.addEventListener("visibilitychange", render);
  motion.addEventListener("change", () => {
    playing = false;
    render();
  });
  render();
}
