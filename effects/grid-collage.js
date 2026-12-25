import { animate, mobile, onceVisible, reduce } from './runtime.js'

export function gridCollage(grid) {
  const cards = [...grid.children]
  const entered = new WeakSet()
  const running = new Map()

  function enter(card, index) {
    if (card.hidden || entered.has(card) || reduce.matches) return
    entered.add(card)
    const distance = mobile.matches ? 14 : 36
    motion(card, [
      { opacity: .5, transform: `translate(${(index % 3 - 1) * distance}px, ${distance}px) rotate(${(index % 3 - 1) * 2}deg) scale(.97)` },
      { opacity: 1, transform: 'none' },
    ], { duration: 620, delay: (index % 3) * 62, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
  }

  function motion(card, keyframes, options) {
    running.get(card)?.cancel()
    const effect = animate(card, keyframes, options)
    if (!effect) return
    running.set(card, effect)
    effect.onfinish = () => { if (running.get(card) === effect) running.delete(card) }
  }

  if (!reduce.matches) {
    cards.forEach((card, index) => onceVisible(card, () => enter(card, index), .12))
  }

  grid.addEventListener('focusin', (event) => {
    const card = event.target.closest('.project-card')
    running.get(card)?.cancel()
    running.delete(card)
  })
  reduce.addEventListener('change', ({ matches }) => {
    if (!matches) return
    for (const effect of running.values()) effect.cancel()
    running.clear()
  })

  return {
    capture() {
      if (reduce.matches) return null
      return new Map(cards.filter((card) => !card.hidden).map((card) => [card, card.getBoundingClientRect()]))
    },
    rearrange(previous) {
      if (!previous || reduce.matches) return
      cards.forEach((card, index) => {
        if (card.hidden) {
          running.get(card)?.cancel()
          running.delete(card)
          return
        }
        const next = card.getBoundingClientRect()
        if (next.bottom <= 0 || next.top > innerHeight) return
        const old = previous.get(card)
        if (old) {
          const x = old.left - next.left
          const y = Math.max(-170, Math.min(170, old.top - next.top))
          if (x || y) motion(card, [
            { transform: `translate(${x}px, ${y}px)`, opacity: .69 },
            { transform: 'none', opacity: 1 },
          ], { duration: 420, easing: 'cubic-bezier(.2,.85,.3,1)' })
        } else {
          entered.delete(card)
          enter(card, index)
        }
      })
    },
  }
}
