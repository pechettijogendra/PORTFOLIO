import { clamp, onceVisible, reduce } from './runtime.js'

const glyphs = '✿✳❋✽✼∗012XQ#$'

export function floralScramble(headings) {
  if (reduce.matches) return
  for (const heading of headings) {
    onceVisible(heading, () => {
      if (reduce.matches) return
      const readable = heading.innerText.trim().replace(/\s+/g, ' ')
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
      const words = []
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (node.textContent.trim()) words.push([node, node.textContent])
      }
      heading.setAttribute('aria-label', readable)
      for (const entry of words) {
        const original = entry[0]
        const ghost = document.createElement('span')
        ghost.className = 'floral-word'
        ghost.dataset.label = entry[1]
        ghost.setAttribute('aria-hidden', 'true')
        const live = document.createElement('span')
        live.textContent = entry[1]
        ghost.append(live)
        original.replaceWith(ghost)
        entry[0] = live
      }
      heading.classList.add('is-blooming')
      const started = performance.now()
      let previous = -1

      function bloom(now) {
        const progress = reduce.matches ? 1 : clamp((now - started) / 660)
        const beat = Math.floor(progress * 15)
        if (beat !== previous) {
          let offset = 0
          for (const [live, original] of words) {
            live.textContent = [...original].map((symbol, i) => {
              if (!/[\p{L}\p{N}]/u.test(symbol) || progress >= .32 + .63 * ((offset + i) / readable.length)) return symbol
              return glyphs[(beat * 7 + (offset + i) * 3) % glyphs.length]
            }).join('')
            offset += original.length
          }
          previous = beat
        }
        if (progress < 1) requestAnimationFrame(bloom)
        else {
          for (const [live, original] of words) live.parentElement.replaceWith(document.createTextNode(original))
          heading.classList.remove('is-blooming')
          heading.removeAttribute('aria-label')
        }
      }
      requestAnimationFrame(bloom)
    }, .55)
  }
}
