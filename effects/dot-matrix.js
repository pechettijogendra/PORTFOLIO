import { clamp, reduce } from './runtime.js'
import { icon } from '../icons.js'

const glyphs = {
  P: [30, 17, 17, 30, 16, 16, 16], '.': [0, 0, 0, 0, 0, 12, 12],
  J: [15, 2, 2, 2, 18, 18, 12], O: [14, 17, 17, 17, 17, 17, 14],
  G: [14, 17, 16, 23, 17, 17, 15], E: [31, 16, 16, 30, 16, 16, 31],
  N: [17, 25, 21, 19, 17, 17, 17], D: [30, 17, 17, 17, 17, 17, 30],
  R: [30, 17, 17, 30, 20, 18, 17], A: [14, 17, 17, 31, 17, 17, 17],
}

export function dotMatrix(hero, name) {
  if (reduce.matches || location.hash || scrollY > 30) return
  const node = document.createElement('div')
  node.className = 'dot-intro'
  node.innerHTML = `<div class="dot-readout" aria-hidden="true"><span class="mono">Portfolio</span><canvas></canvas><span class="mono"></span></div><button type="button" class="mono">Skip intro ${icon('arrow-right')}</button>`
  node.querySelector('.dot-readout .mono:last-child').textContent = name
  const canvas = node.querySelector('canvas')
  const context = canvas.getContext('2d')
  if (!context) return
  const text = name.toUpperCase()
  const cols = text.length * 6 + 5
  const rows = 19
  const pitch = 10
  canvas.width = cols * pitch
  canvas.height = rows * pitch
  const glow = getComputedStyle(hero).getPropertyValue('--accent').trim()
  hero.append(node)
  const started = performance.now()
  let frame
  let ended = false
  const skip = node.querySelector('button')
  const close = () => {
    if (ended) return
    ended = true
    cancelAnimationFrame(frame)
    clearTimeout(deadline)
    removeEventListener('keydown', onKey)
    removeEventListener('scroll', onScroll)
    reduce.removeEventListener('change', onPreference)
    if (document.activeElement === skip) hero.querySelector('.hero-actions a')?.focus({ preventScroll: true })
    node.classList.add('is-done')
    skip.hidden = true
    setTimeout(() => node.remove(), reduce.matches ? 0 : 240)
  }
  const onKey = (event) => { if (event.key === 'Escape') close() }
  const onScroll = () => { if (scrollY > 36) close() }
  const onPreference = () => { if (reduce.matches) close() }
  const deadline = setTimeout(close, 1820)
  addEventListener('keydown', onKey)
  addEventListener('scroll', onScroll, { passive: true })
  reduce.addEventListener('change', onPreference)
  skip.addEventListener('click', close)
  hero.querySelector('.hero-actions')?.addEventListener('focusin', close, { once: true })

  function paint(now) {
    const time = now - started
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = glow
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const column = x - 3
        const row = y - 6
        const letter = glyphs[text[Math.floor(column / 6)]]
        const lit = column >= 0 && column % 6 < 5 && !!((letter?.[row] ?? 0) & (16 >> (column % 6)))
        const wave = (x + 0.45 * y) * 6
        const sweep = clamp(1 - Math.abs(time - wave - 160) / 300)
        const value = lit ? clamp((time - wave) / 260) : 0
        const decay = clamp(1 - (time - 1350 - (cols - x) * 2) / 350)
        context.globalAlpha = (.065 + .24 * sweep + .70 * value) * decay
        context.beginPath()
        context.arc((x + .5) * pitch, (y + .5) * pitch, 1 + 1.8 * value + sweep * .4, 0, Math.PI * 2)
        context.fill()
      }
    }
    frame = requestAnimationFrame(paint)
  }
  frame = requestAnimationFrame(paint)
}
