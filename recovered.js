const stages = document.querySelector(".holds-choices");
if (stages) {
  const notes = stages.closest("figure").querySelectorAll(".holds-note");
  const choices = stages.querySelectorAll("button");
  choices.forEach((choice, i) => {
    choice.addEventListener("click", () => {
      choices.forEach((item, j) => {
        item.setAttribute("aria-pressed", String(i === j));
        notes[j].hidden = i !== j;
      });
    });
  });
  stages.hidden = false;
}

// Both views refer to one conversation. Only its closer has a resume action.
const pair = document.querySelector(".orbit-pair");
if (pair) {
  const actions = pair.querySelectorAll("button");
  const views = ["Your orbit", "Silver panda’s orbit"];
  function render(endedBy) {
    const active = endedBy === null;
    actions.forEach((button, i) => {
      button.hidden = !active && i !== endedBy;
      button.textContent = active ? "end chat" : "resume chat";
      button.setAttribute("aria-label", button.textContent + " — " + views[i]);
      button.closest(".orbit-line").querySelector("small").textContent =
        active ? "online now" : "chat ended";
    });
    pair.querySelector(".orbit-rule").textContent = active
      ? "Try ending the chat from either side."
      : endedBy === 0
        ? "You ended the chat. Only you can resume it."
        : "Silver panda ended the chat. Only they can resume it.";
    pair.dataset.active = String(active);
  }
  actions.forEach((button, i) => {
    button.addEventListener("click", () => render(pair.dataset.active === "true" ? i : null));
  });
  render(0);
}
