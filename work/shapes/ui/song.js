import { reveal } from './kit/motion.js'
import { fitFrame } from './frame.js'
fitFrame()

const all = s => [...document.querySelectorAll(s)]
const body = document.body

// Attributes: pick one to see every place that carries it. Pick it again to let go.
function pick(name) {
  if (name) body.dataset.pickOn = name
  else delete body.dataset.pickOn
  for (const b of all('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === name)
  for (const c of all('.ctx')) c.toggleAttribute('data-without', !!name && !c.querySelector(`[data-a="${name}"]`))
}
for (const b of all('[data-pick]')) b.onclick = () => pick(body.dataset.pickOn === b.dataset.pick ? '' : b.dataset.pick)

// Taxonomy, attributes, actions
for (const t of all('[data-tab]')) t.onclick = () => {
  pick('')
  for (const o of all('[data-tab]')) o.setAttribute('aria-pressed', o === t)
  for (const p of all('[data-panel]')) p.hidden = p.dataset.panel !== t.dataset.tab
}

// Actions belong to the song, so using one anywhere shows everywhere. It keeps time but makes no sound.
const length = 222
let at = 84, timer
const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const tick = () => {
  body.style.setProperty('--p', at / length)
  for (const el of all('[data-at]')) el.textContent = time(at)
  for (const el of all('[data-left]')) el.textContent = `−${time(length - at)}`
}
const toggle = (act, on) => {
  for (const b of all(`[data-act="${act}"]`)) b.setAttribute('aria-pressed', on)
}
const actions = {
  play() {
    const on = body.classList.toggle('is-playing')
    toggle('play', on)
    clearInterval(timer)
    if (on) timer = setInterval(() => { at = (at + 1) % length; tick() }, 1000)
  },
  like() { toggle('like', body.classList.toggle('is-liked')) },
  share() { reveal(all('.bubble, .say'), 0) },
}
for (const b of all('[data-act]')) b.onclick = actions[b.dataset.act]
tick()
