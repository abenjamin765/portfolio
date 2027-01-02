// Start the sway only once every badge can be drawn, so none of it is missed.
const badges = document.querySelector('.badges')
if (badges) {
  // Where the row slides, let the keyboard slide it too.
  const row = badges.querySelector('ul')
  new ResizeObserver(() => {
    if (row.scrollWidth > row.clientWidth) row.tabIndex = 0
    else row.removeAttribute('tabindex')
  }).observe(row)
  await Promise.allSettled([...badges.querySelectorAll('img')].map((img) => img.decode()))
  badges.classList.add('is-ready')
}
