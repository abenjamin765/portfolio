import { curves } from "./curves.js";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
$(".print")?.addEventListener("click", () => window.print());
for (const probe of all(".probe")) {
  const slider = probe.querySelector("input");
  const update = () => {
    const n = Number(slider.value),
      time = Math.round((n * 400) / 24) + " ms",
      values = curves.map((line) => (100 * line[n]).toFixed(1) + "%");
    probe.querySelector(".readout span").textContent = time;
    slider.setAttribute(
      "aria-valuetext",
      time + ", overshoot " + values[0] + ", ease out " + values[1]
    );
    probe.querySelectorAll(".travel").forEach((row, i) => {
      row.querySelector("b").textContent = values[i];
      row.querySelector("i").style.left = values[i];
    });
  };
  slider.oninput = update;
  update();
}
const options = all("[data-bio]");
if (options.length) {
  const showBio = () => {
    const index = options.findIndex(
      (option) => option.dataset.bio === location.hash.slice(1)
    );
    const selected = Math.max(index, 0);
    $(".intro p").textContent =
      $("#alternatives").content.children[selected].textContent;
    options.forEach((option, i) =>
      option.setAttribute("aria-pressed", i === selected)
    );
  };
  options.forEach(
    (button) =>
      (button.onclick = () => {
        location.hash = button.dataset.bio;
      })
  );
  addEventListener("hashchange", showBio);
  showBio();
}
const switchLayout = (mode) => {
  $(".projects").classList.toggle("rows", mode === "list");
  for (const button of all("[data-layout]"))
    button.setAttribute("aria-pressed", button.dataset.layout === mode);
};
if ($(".projects")) {
  switchLayout(new URLSearchParams(location.search).get("view"));
  for (const button of all("[data-layout]"))
    button.onclick = () => {
      const mode = button.dataset.layout;
      switchLayout(mode);
      history.replaceState(null, "", `?view=${mode}#work`);
    };
}
const slides = all(".slide"),
  controls = all(".deckbottom button"),
  jumps = all(".deckbottom a");
import { playVisible } from "./playback.js";
let current = 0;
function display() {
  const n = Number(location.hash.slice(1));
  const previous = current;
  current = Number.isInteger(n) && n > 0 && n <= slides.length ? n - 1 : 0;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    jumps[i].setAttribute("aria-current", i === current ? "step" : "false");
  });
  const note = document.getElementById("speaker-note");
  if (note) note.textContent = slides[current].dataset.note;
  $(".slides").style.setProperty(
    "--enter-x",
    current < previous ? "-18px" : "18px"
  );
  $(".slides").scrollTop = 0;
  $("output").textContent = `${current + 1} / ${slides.length}`;
  controls[0].disabled = current === 0;
  controls[1].disabled = current === slides.length - 1;
  playVisible(slides[current]);
}
if (slides.length) {
  const go = (i) => {
    if (i >= 0 && i < slides.length) {
      history.replaceState(null, "", "#" + (i + 1));
      display();
    }
  };
  controls.forEach((b, i) => (b.onclick = () => go(current + (i ? 1 : -1))));
  jumps.forEach(
    (a, i) =>
      (a.onclick = (e) => {
        e.preventDefault();
        go(i);
      })
  );
  addEventListener("hashchange", display);
  addEventListener("keydown", (e) => {
    if (
      document.querySelector("dialog[open]") ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.matches("input,select,textarea")
    )
      return;
    const index = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: slides.length - 1,
      PageUp: current - 1,
      PageDown: current + 1,
    }[e.key];
    if (index !== undefined) {
      e.preventDefault();
      go(index);
    }
  });
  const f = $(".fullscreen");
  if (slides.every(slide => slide.dataset.note)) {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "notes-toggle";
    toggle.textContent = "Notes";
    toggle.setAttribute("aria-label", "Notes for the speaker");
    toggle.setAttribute("aria-controls", "speaker-note");
    toggle.setAttribute("aria-expanded", "false");
    const note = document.createElement("aside");
    note.id = "speaker-note";
    note.hidden = true;
    note.setAttribute("aria-live", "polite");
    f.before(toggle);
    document.body.append(note);
    toggle.onclick = () => {
      note.hidden = !note.hidden;
      toggle.setAttribute("aria-expanded", String(!note.hidden));
    };
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !note.hidden && !$("dialog[open]")) toggle.click();
    });
  }
  f.hidden = !document.fullscreenEnabled;
  f.onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  document.onfullscreenchange = () =>
    f.setAttribute(
      "aria-label",
      document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen"
    );
  display();
} else playVisible(document);

// Let a presenter inspect the original evidence without losing the slide.
for (const image of all(
  ".v-board > img, .v-kit > img, .compare img, .concepts img, .sponsor-proof img, .shipped-prompt img, .proofs img, .duet img, .product-shot, .iter-img > img"
)) {
  const open = document.createElement("button");
  open.className = "enlarge";
  open.setAttribute("aria-label", "Enlarge: " + image.alt);
  image.replaceWith(open);
  open.append(image);
  open.onclick = () => {
    const dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", image.alt);
    dialog.innerHTML =
      '<div class="tools"><button>Zoom in</button><button>Close ×</button></div><div class="pan"></div>';
    const [zoom, close] = dialog.querySelectorAll("button"),
      pan = dialog.querySelector(".pan");
    pan.append(image.cloneNode());
    document.body.append(dialog);
    zoom.onclick = () => {
      zoom.textContent = pan.classList.toggle("large")
        ? "Fit image"
        : "Zoom in";
    };
    close.onclick = () => dialog.close();
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    dialog.onclose = () => {
      dialog.remove();
      open.focus({ preventScroll: true });
    };
    dialog.showModal();
  };
}
