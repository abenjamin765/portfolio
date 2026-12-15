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

// Visible career examples share one playback queue with the expandable story.
showEntry();
const career = document.querySelector(".career");
const observer = new IntersectionObserver(async (entries) => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  observer.disconnect();
  const { playVisible } = await import("/playback.js");
  playVisible(career);
}, { rootMargin: "650px" });
observer.observe(career);
