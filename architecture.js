// These examples illustrate permission and pricing rules with fictional records.
for (const example of document.querySelectorAll(".trace")) {
  const buttons = example.querySelectorAll("[data-case]");
  const caption = example.querySelector("figcaption");
  const original = caption.textContent;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const choice = button.dataset.case;
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      if (example.classList.contains("access-trace")) {
        const mathOnly = choice === "math";
        example.querySelector("[data-reading]").hidden = mathOnly;
        example.querySelector("[data-total]").textContent = mathOnly ? "1 assignment" : "2 assignments";
        caption.textContent = mathOnly
          ? "The ID still matches. Without access to Elena’s reading class, this teacher sees only her math assignment."
          : original;
      } else {
        for (const offer of example.querySelectorAll("[data-store]")) {
          const discounted = offer.dataset.store === choice;
          offer.querySelector("s").hidden = !discounted;
          offer.querySelector("b").textContent = discounted ? "$22" : "$24";
        }
        caption.textContent = choice === "B"
          ? "Store B now offers the same ten pieces for $22. Store A shows its regular $24 price."
          : original;
      }
    });
  }
}
