const specimen = document.querySelector(".nv-demo");
const choices = { appearance: ["light", "dark"], contrast: ["standard", "more"] };
for (const button of specimen.querySelectorAll("[data-pref]")) {
  button.addEventListener("click", () => {
    const preference = button.dataset.pref;
    const selected = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(selected));
    specimen.setAttribute("data-nv-" + preference, choices[preference][Number(selected)]);
    specimen.querySelector("output").value = getComputedStyle(specimen)
      .getPropertyValue("--nv-color-success").trim().toUpperCase();
  });
}
