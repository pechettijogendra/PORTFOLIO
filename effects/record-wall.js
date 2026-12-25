import { mobile, reduce } from './runtime.js'

export function recordWall(grid) {
  const cards = [...grid.querySelectorAll('details')]
  grid.classList.add('is-record-wall')
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('record-in-view', entry.isIntersecting)
  }) : null

  for (const card of cards) {
    if (observer) observer.observe(card)
    else card.classList.add('record-in-view')
    card.addEventListener('toggle', () => {
      if (!card.open || !mobile.matches || reduce.matches) return
      for (const other of cards) if (other !== card) other.open = false
    })
  }
  addEventListener('pagehide', ({ persisted }) => { if (!persisted) observer?.disconnect() })
}
