import { createFilter } from './kit/filter/filter.js'
import { createSlider } from './kit/slider/slider.js'
import { createButton } from './kit/button/button.js'
import { createConfetti } from './kit/confetti/confetti.js'
import { fitFrame } from './frame.js'

const $ = s => document.querySelector(s)
const root = document.documentElement
fitFrame()

// One set of markup, three stylesheets. The old one goes only when the new one has loaded.
const taglines = { lucent: 'Made of light.', tactile: 'Made to be pressed.', graphic: 'Made of type.' }
const sheet = name => new Promise((done, fail) => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `kit/${name}.css`, media: 'not all', onload: () => done(link), onerror: fail })
  link.dataset.skin = name
  document.querySelector('link[data-skin]').after(link)
})
const sheets = { lucent: Promise.resolve($('link[data-skin]')) }
let wanted = 'lucent'
const load = name => sheets[name] ??= sheet(name)
const sliders = []
const use = async name => {
  wanted = name
  await load(name)
  if (wanted !== name) return
  const change = () => {
    for (const link of document.querySelectorAll('link[data-skin]')) link.media = link.dataset.skin === name ? 'all' : 'not all'
    root.dataset.language = name
    $('.tagline').textContent = taglines[name]
    sliders.forEach(s => s.set(s.value()))
  }
  if (document.startViewTransition) document.startViewTransition(change)
  else change()
}
createFilter($('#language'), [], { onChange: use })
addEventListener('load', () => { load('tactile'); load('graphic') })

// Player: it keeps time but makes no sound.
const length = 222
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const seek = createSlider($('#seek'), { format: v => `${time(v)} of ${time(length)}` })
sliders.push(seek, ...['#vol', '#bright'].map(id => createSlider($(id), { format: v => `${v} percent` })))
const show = () => { $('#at').textContent = time(seek.value()); $('#left').textContent = '−' + time(length - seek.value()) }
$('#seek').addEventListener('input', show)
let timer
const play = on => {
  $('#play').setAttribute('aria-pressed', on)
  $('#play').setAttribute('aria-label', on ? 'Pause' : 'Play')
  clearInterval(timer)
  if (on) timer = setInterval(() => { seek.set((seek.value() + 1) % length); show() }, 1000)
}
$('#play').onclick = () => play($('#play').getAttribute('aria-pressed') !== 'true')
$('#prev').onclick = $('#next').onclick = () => { seek.set(0); show() }

// Publish: pending, then done.
const burst = createConfetti($('#publish'))
const publish = createButton($('#publish'), { hold: 2200 })
$('#publish').onclick = () => {
  if (publish.state() !== 'rest') return
  publish.pending()
  setTimeout(() => { publish.success(); burst.fire() }, 1100)
}

for (const box of document.querySelectorAll('.list .sh-checkbox'))
  box.onchange = () => box.closest('li').toggleAttribute('data-done', box.checked)
