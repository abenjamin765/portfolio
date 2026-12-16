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

const branches = document.querySelector(".branches");
if (branches) {
  const note = document.querySelector(".branch-note");
  const captions = [
    note.textContent,
    "When Sam replied “Banana,” the bot showed the format of an email address so Sam could try again."
  ];
  const buttons = [...branches.querySelectorAll("button")];
  function showBranch(index) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    note.textContent = captions[index];
    branches.closest(".snap-story").dataset.branch = index;
  }
  buttons.forEach((button, i) => button.onclick = () => showBranch(i));
  showBranch(0);
  branches.hidden = false;
}
