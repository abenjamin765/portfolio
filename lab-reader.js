// Play the case's films only while they're on screen, and never for people who prefer reduced motion
// (they see the poster, which is the finished state).
const still = matchMedia("(prefers-reduced-motion: reduce)");
const films = document.querySelectorAll(".lr-film video");
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (still.matches || !e.isIntersecting) e.target.pause();
    else e.target.play().catch(() => {});
  }
}, { threshold: 0.4 });
films.forEach((v) => io.observe(v));
still.addEventListener("change", () => { if (still.matches) films.forEach((v) => v.pause()); });
