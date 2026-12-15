// Open the referenced career entry even on repeat visits to the same fragment.
function showEntry() {
  const entry = document.getElementById(location.hash.slice(1));
  if (!entry?.matches(".entry")) return;
  entry.open = true;
  entry.scrollIntoView();
  entry.querySelector("summary").focus({ preventScroll: true });
}
window.addEventListener("hashchange", showEntry);
document.querySelector(".roster").addEventListener("click", (event) => {
  if (event.currentTarget.hash === location.hash) showEntry();
});

// Keep StageShow off the critical path. Shared playback coordinates motion and replay.
let loaded = false;
for (const entry of document.querySelectorAll(".entry:has(.shot)")) {
  entry.addEventListener("toggle", async () => {
    if (loaded || !entry.open) return;
    loaded = true;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/assets/film.css";
    const styled = new Promise((resolve) => {
      css.onload = css.onerror = resolve;
    });
    document.head.append(css);
    const [{ playVisible }] = await Promise.all([
      import("/playback.js"),
      styled,
    ]);
    playVisible(document.querySelector(".career"));
  });
}
showEntry();
