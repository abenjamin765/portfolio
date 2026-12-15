// Relative luminance and pairwise contrast (WCAG 2.x). The fixed example
// was generated with Shapes Color Lab; other colors are measured in place.
function luminance(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
for (const lab of document.querySelectorAll("[data-color]")) {
  const picker = lab.querySelector("input"),
    result = lab.querySelector(".lab-result");
  function measure(color) {
    lab
      .querySelector(".solve")
      .setAttribute("aria-pressed", String(color.toLowerCase() === "#636363"));
    lab
      .querySelector(".reset")
      .setAttribute("aria-pressed", String(color.toLowerCase() === "#8a8a8a"));
    picker.value = color;
    lab.style.setProperty("--ink-test", color);
    lab.querySelector("label b").textContent = color.toUpperCase();
    const l = luminance(color);
    let low = Infinity,
      which = "";
    for (const tile of lab.querySelectorAll(".lab-print>div")) {
      const [name, hex] = tile.querySelector("small").textContent.split(" · ");
      const bg = luminance(hex);
      const ratio = (Math.max(l, bg) + 0.05) / (Math.min(l, bg) + 0.05);
      const label = tile.querySelector("strong");
      label.dataset.pass = String(ratio >= 4.5);
      label.textContent =
        ratio.toFixed(2) + ":1 · " + (ratio >= 4.5 ? "Pass" : "Fail");
      if (ratio < low) {
        low = ratio;
        which = name;
      }
    }
    result.textContent = `${which} is the limiting surface at ${low.toFixed(
      2
    )}:1. ${
      low >= 4.5
        ? "All three pairs meet the threshold."
        : "Not all three pairs meet the threshold."
    }`;
  }
  picker.addEventListener("input", () => measure(picker.value));
  lab.querySelector(".solve").onclick = () => measure("#636363");
  lab.querySelector(".reset").onclick = () => measure("#8a8a8a");
  measure(picker.value);
}
for (const control of document.querySelectorAll(".change-space"))
  control.onclick = () => {
    const on = control.closest(".atlas-demo").classList.toggle("grouped");
    control.setAttribute("aria-pressed", String(on));
    control.textContent = on ? "Restore equal spacing" : "Group related lines";
  };
const show = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("is-seen");
        show.unobserve(entry.target);
      }
  },
  { threshold: 0.35 }
);
for (const target of document.querySelectorAll(".growth")) show.observe(target);
