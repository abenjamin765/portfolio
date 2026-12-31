// Measured / Changed toggle on the dispatch card. Without JS the measured state shows.
for (const group of document.querySelectorAll('[data-switch]')) {
  const buttons = group.querySelectorAll('.choices button')
  buttons.forEach((button, index) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button))
    group.dataset.switch = index
    group.querySelectorAll('[data-stage]').forEach(panel => panel.hidden = +panel.dataset.stage !== index)
  })
}

// Fit the active slide to its stage.
const stage = document.querySelector('.slides')
if (stage) {
  const fit = () => {
    const slide = stage.querySelector('.slide:not([hidden])')
    if (!slide) return
    slide.style.zoom = ''
    const scale = stage.clientHeight / slide.offsetHeight
    // Desktop shrinks further; narrow screens keep text readable and scroll if still too tall.
    if (scale < 1) slide.style.zoom = Math.max(innerWidth > 800 && innerHeight > 550 ? .6 : .72, scale - .015)
  }
  new MutationObserver(fit).observe(stage, { subtree: true, attributes: true, attributeFilter: ['hidden'] })
  const ro = new ResizeObserver(fit)
  ro.observe(stage)
  stage.querySelectorAll('.slide').forEach(s => ro.observe(s))
  document.fonts.ready.then(fit)
  window.addEventListener('load', fit)
}
