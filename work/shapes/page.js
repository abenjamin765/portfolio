// Contrast tile: the WCAG ratio of the letters against black, computed from the color on screen.
const light = document.querySelector('#light')
const tile = light.closest('.tool')
function read() {
  const v = Math.round(light.value * 2.55)
  const c = v / 255
  const lum = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  const ratio = (lum + .05) / .05
  tile.style.setProperty('--c', `rgb(${v} ${v} ${v})`)
  document.querySelector('#ratio').textContent = (Math.floor(ratio * 100) / 100).toFixed(2)
  document.querySelector('#verdict').textContent = ratio >= 4.5 ? 'Passes' : ratio >= 3 ? 'Large text only' : 'Fails'
}
light.addEventListener('input', read)
read()

// Spring tile: the curves draw once, when they're first seen.
const springs = document.querySelector('.springs')
springs.classList.add('draw')
new IntersectionObserver((seen, io) => {
  if (seen.some(e => e.isIntersecting)) { springs.classList.add('on'); io.disconnect() }
}, { threshold: .4 }).observe(springs)
