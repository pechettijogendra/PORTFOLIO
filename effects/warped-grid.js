import { clamp, mobile, onceVisible, reduce } from './runtime.js'

export function warpedGrid(panel) {
  const background = panel.querySelector('.roadmap-grid')
  if (reduce.matches) return
  onceVisible(panel, () => {
    if (reduce.matches) return
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const lines = document.createElementNS(svg.namespaceURI, 'path')
    svg.setAttribute('viewBox', '0 0 1000 300')
    svg.setAttribute('preserveAspectRatio', 'none')
    lines.setAttribute('fill', 'none')
    lines.setAttribute('stroke', 'currentColor')
    lines.setAttribute('stroke-width', '1')
    svg.append(lines)
    background.append(svg)
    background.classList.add('is-warped')

    const columns = 30
    const rows = 12
    let target = { x: 500, y: 160 }
    let cursor = { ...target }
    let goal = 0
    let strength = 0
    let frame = 0
    let visible = true
    let tapTimer

    function paint() {
      const mesh = Array.from({ length: rows }, (_, row) => {
        const depth = row / (rows - 1)
        return Array.from({ length: columns }, (_, column) => {
          const x = 500 + (column - (columns - 1) / 2) * (21 + depth * 60)
          const y = 22 + depth ** 1.65 * 284
          const dx = cursor.x - x
          const dy = cursor.y - y
          const pull = Math.exp(-(dx * dx + 1.8 * dy * dy) / 64500) * strength * .58
          return `${(x + dx * pull).toFixed(1)},${(y + dy * pull).toFixed(1)}`
        })
      })
      lines.setAttribute('d', [
        ...mesh.map((row) => `M${row.join('L')}`),
        ...mesh[0].map((_, column) => `M${mesh.map((row) => row[column]).join('L')}`),
      ].join(''))
    }

    function update() {
      frame = 0
      if (!visible || reduce.matches) return
      cursor.x += (target.x - cursor.x) * .19
      cursor.y += (target.y - cursor.y) * .19
      strength += (goal - strength) * .15
      paint()
      if (Math.abs(goal - strength) > .006 || Math.hypot(target.x - cursor.x, target.y - cursor.y) > .6) {
        frame = requestAnimationFrame(update)
      }
    }

    const schedule = () => { if (!frame && visible && !reduce.matches) frame = requestAnimationFrame(update) }
    const release = () => {
      goal = 0
      schedule()
    }
    const stir = (event, amount) => {
      if (reduce.matches) return
      const bounds = panel.getBoundingClientRect()
      target = {
        x: clamp((event.clientX - bounds.left) / bounds.width) * 1000,
        y: clamp((event.clientY - bounds.top) / bounds.height) * 300,
      }
      goal = amount
      schedule()
    }
    const move = (event) => { if (event.pointerType !== 'touch' && !mobile.matches) stir(event, 1) }
    const tap = (event) => {
      if (event.pointerType !== 'touch' && !mobile.matches) return
      stir(event, .66)
      clearTimeout(tapTimer)
      tapTimer = setTimeout(release, 290)
    }
    const reset = () => {
      clearTimeout(tapTimer)
      cancelAnimationFrame(frame)
      frame = 0
      goal = 0
      strength = 0
      if (visible) paint()
    }

    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) reset()
      else paint()
    }) : null
    observer?.observe(panel)
    paint()
    panel.addEventListener('pointermove', move, { passive: true })
    panel.addEventListener('pointerdown', tap, { passive: true })
    panel.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'touch' && !mobile.matches) release()
    })
    reduce.addEventListener('change', reset)
    mobile.addEventListener('change', reset)
    addEventListener('pagehide', ({ persisted }) => {
      reset()
      if (!persisted) observer?.disconnect()
    })
  }, .1)
}
