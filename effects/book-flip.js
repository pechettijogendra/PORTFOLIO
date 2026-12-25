import { animate, reduce } from './runtime.js'
import { icon } from '../icons.js'

export function bookFlip(dialog) {
  const container = dialog.querySelector('#project-dialog-content')
  let at = 0
  let pages = []
  let pointer = null
  let turn
  let leaf
  let previous
  let next
  let counter

  function show(index, direction = 0) {
    if (!pages[index]) return
    at = index
    const [label, html] = pages[at]
    turn?.cancel()
    leaf.innerHTML = `<h3>${label}</h3><div class="book-text">${html}</div><span class="book-page-no mono" aria-hidden="true">${String(at + 1).padStart(2, '0')}</span>`
    leaf.style.removeProperty('--drag-angle')
    previous.setAttribute('aria-disabled', String(at === 0))
    next.setAttribute('aria-disabled', String(at === pages.length - 1))
    counter.textContent = `${String(at + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')} · ${label}`
    if (direction) turn = animate(leaf, [
      { transform: `rotateY(${direction * 56}deg)`, opacity: .5, filter: 'brightness(.7)' },
      { transform: 'rotateY(0)', opacity: 1, filter: 'brightness(1)' },
    ], { duration: 460, easing: 'cubic-bezier(.16,.88,.26,1)' })
  }

  function move(direction) {
    if (dialog.open) show(at + direction, direction)
  }

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  })

  dialog.addEventListener('close', () => {
    pointer = null
    turn?.cancel()
  })
  reduce.addEventListener('change', ({ matches }) => {
    if (matches) turn?.cancel()
  })

  return function open({ title, overview, status, notes }) {
    dialog.querySelector('#project-dialog-title').textContent = title
    pages = notes
    container.innerHTML = `
      <p class="book-overview">${overview}</p>
      <p class="availability mono"><i></i> ${status}</p>
      <div class="book-stage"><div class="book-binding" aria-hidden="true"></div><div class="book-leaf"></div></div>
      <div class="book-controls">
        <button class="book-nav" type="button" data-turn="prev">${icon('arrow-left')} Previous</button>
        <span class="book-counter mono" role="status"></span>
        <button class="book-nav" type="button" data-turn="next">Next ${icon('arrow-right')}</button>
      </div>
      <p class="book-tip mono">Drag, swipe, or use arrow keys</p>`
    leaf = container.querySelector('.book-leaf')
    previous = container.querySelector('[data-turn="prev"]')
    next = container.querySelector('[data-turn="next"]')
    counter = container.querySelector('.book-counter')
    previous.addEventListener('click', () => move(-1))
    next.addEventListener('click', () => move(1))
    leaf.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary || event.target.closest('a, button')) return
      pointer = { x: event.clientX, y: event.clientY, id: event.pointerId }
      leaf.setPointerCapture?.(event.pointerId)
    })
    leaf.addEventListener('pointermove', (event) => {
      if (pointer?.id !== event.pointerId || reduce.matches) return
      const distance = event.clientX - pointer.x
      if (Math.abs(distance) <= Math.abs(event.clientY - pointer.y) || !pages[at + Math.sign(-distance)]) return
      turn?.cancel()
      leaf.style.setProperty('--drag-angle', `${Math.max(-34, Math.min(34, distance * .24))}deg`)
    })
    const reset = () => {
      pointer = null
      leaf.style.removeProperty('--drag-angle')
    }
    leaf.addEventListener('pointercancel', reset)
    leaf.addEventListener('pointerup', (event) => {
      if (pointer?.id !== event.pointerId) return
      const dx = event.clientX - pointer.x
      const dy = event.clientY - pointer.y
      reset()
      if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.18)) move(dx < 0 ? 1 : -1)
    })
    show(0)
    dialog.showModal()
  }
}
