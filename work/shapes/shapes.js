const frames = [...document.querySelectorAll('.languages iframe')]
let task
window.addEventListener('message', e => {
  if (e.origin !== location.origin || !frames.some(f => f.contentWindow === e.source)) return
  if (e.data.type === 'task') task = e.data
  if (task) for (const frame of frames) frame.contentWindow.postMessage(task, location.origin)
})

for (const group of document.querySelectorAll('[data-switch]')) {
  const buttons = group.querySelectorAll('.choices button')
  buttons.forEach((button,index) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button))
    group.dataset.switch = index
    group.querySelectorAll('[data-stage]').forEach(panel => panel.hidden = +panel.dataset.stage !== index)
  })
}

const words = document.querySelector('.words')
if (words) {
  let timer
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      timer = setTimeout(() => words.classList.add('ordered'), 1250)
      observer.disconnect()
    }
  }, {threshold:.45})
  observer.observe(words)
  words.querySelector('button').onclick = () => {
    clearTimeout(timer)
    observer.disconnect()
    words.classList.toggle('ordered')
  }
}

// Fit the active desktop slide to its stage. Narrow screens scroll at reading size.
const stage = document.querySelector('.slides')
if (stage) {
  const fit = () => {
    const slide = stage.querySelector('.slide:not([hidden])')
    if (!slide) return
    slide.style.zoom = ''
    if (innerWidth > 800 && innerHeight > 550) {
      const scale = stage.clientHeight / slide.offsetHeight
      if (scale < 1) slide.style.zoom = Math.max(.68, scale - .015)
    }
  }
  new MutationObserver(fit).observe(stage, {subtree:true, attributes:true, attributeFilter:['hidden']})
  new ResizeObserver(fit).observe(stage)
  document.fonts.ready.then(fit)
  window.addEventListener('load',fit)
}
