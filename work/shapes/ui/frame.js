// These demos sit in same-origin iframes, so each language's stylesheet stays clear of the page's own.
// The frame takes the height of its content.
export function fitFrame() {
  const frame = window.frameElement
  if (!frame) return
  document.documentElement.style.overflow = 'hidden'
  document.documentElement.style.scrollbarGutter = 'auto'
  const fit = () => { frame.style.height = `${Math.ceil(document.body.getBoundingClientRect().height)}px` }
  new ResizeObserver(fit).observe(document.body)
  fit()
}
