// Motion layer shared by the homepage, About and case studies.
// Sliding <details> panels and scroll reveals. Nothing runs under reduced motion.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(.2,.8,.2,1)";

// Panels slide open and closed. The native <details> keeps its semantics and keyboard
// behaviour; the toggle is only deferred until a close animation finishes.
for (const d of document.querySelectorAll("details")) {
  const summary = d.querySelector(":scope > summary");
  if (!summary) continue;
  // Lazy images inside would load after we measure and make the panel jump; warm them early.
  const imgs = [...d.querySelectorAll("img[loading=lazy]")];
  const warm = () => imgs.forEach((i) => (i.loading = "eager"));
  summary.addEventListener("pointerenter", warm, { once: true });
  summary.addEventListener("focus", warm, { once: true });
  let anim = null, turn = 0;
  summary.addEventListener("click", async (e) => {
    if (still.matches) return;
    e.preventDefault();
    const t = ++turn;
    const from = d.getBoundingClientRect().height; // mid-animation height if reversing
    anim?.cancel();
    const opening = !d.open || d.classList.contains("closing");
    d.classList.toggle("closing", !opening);
    d.style.overflow = "hidden";
    d.style.height = from + "px"; // hold still while we open and measure
    d.open = true;
    if (opening) {
      warm();
      const pending = imgs.filter((i) => !i.complete).map((i) => i.decode().catch(() => {}));
      if (pending.length) await Promise.race([Promise.all(pending), new Promise((r) => setTimeout(r, 250))]);
      if (t !== turn) return; // clicked again while waiting
    }
    d.style.height = "";
    const to = opening
      ? d.getBoundingClientRect().height
      : summary.getBoundingClientRect().height + (d.offsetHeight - d.clientHeight);
    anim = d.animate({ height: [from + "px", to + "px"] }, { duration: opening ? 480 : 360, easing: ease });
    if (opening)
      for (const el of d.children)
        if (el !== summary)
          el.animate(
            { opacity: [0, 1], transform: ["translateY(-12px)", "none"] },
            { duration: 520, delay: 70, easing: ease, fill: "backwards" }
          );
    anim.onfinish = () => {
      if (!opening) d.open = false;
      d.classList.remove("closing");
      d.style.overflow = "";
      anim = null;
    };
  });
}

// Blocks below the fold rise into place once, the first time they're scrolled to.
// Anything already on screen at load is left alone, so nothing visible ever blinks out.
const reveal = [
  ".career .section-title, .career > details, .career > article",
  ".leadership .wrap > *, .independent > h2, .studies > article, .independent > article, body > footer",
  ".story > section > *, .story > .scope-line, .story > .sections, .story > .after",
  ".about-spread .bio > *",
].join(",");
if (!still.matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      let i = 0;
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.style.setProperty("--d", i++ * 80 + "ms"); // stagger blocks that arrive together
        target.classList.add("is-in");
        io.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -6% 0px" }
  );
  for (const el of document.querySelectorAll(reveal)) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add("reveal");
    io.observe(el);
  }
}
