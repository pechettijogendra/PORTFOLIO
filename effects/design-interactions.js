import { animate, reduce } from './runtime.js'

export function draftingLens(figure) {
  const stage = figure.querySelector('.hero-image')
  const button = stage.querySelector('.draft-toggle')
  const center = () => {
    stage.style.removeProperty('--draft-x')
    stage.style.removeProperty('--draft-y')
  }
  button.hidden = false
  button.addEventListener('click', () => {
    const active = stage.classList.toggle('is-drafting')
    button.setAttribute('aria-pressed', String(active))
    center()
  })
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || reduce.matches || !stage.classList.contains('is-drafting')) return
    const rect = stage.getBoundingClientRect()
    stage.style.setProperty('--draft-x', `${event.clientX - rect.left}px`)
    stage.style.setProperty('--draft-y', `${event.clientY - rect.top}px`)
  }, { passive: true })
  stage.addEventListener('pointerleave', center)
  reduce.addEventListener('change', center)
}

export function layoutLoupe(grid, dialog, samples) {
  const title = dialog.querySelector('#layout-dialog-title')
  const link = dialog.querySelector('#layout-demo-link')
  const stage = dialog.querySelector('.layout-stage')
  const image = dialog.querySelector('#layout-preview-image')
  const controls = [...dialog.querySelectorAll('button[data-layout]')]
  let sample
  let running

  function show(layout) {
    running?.cancel()
    const mobile = layout === 'mobile'
    stage.dataset.layout = layout
    image.alt = mobile ? sample.mobileAlt : sample.alt
    image.src = mobile ? sample.mobileScreenshot : sample.screenshot
    for (const button of controls) button.setAttribute('aria-pressed', String(button.dataset.layout === layout))
    running = animate(image, [
      { opacity: 0.35, transform: 'translateY(8px) scale(.95)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 310, easing: 'cubic-bezier(.2,.8,.25,1)' })
  }

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-inspect]')
    if (!button) return
    sample = samples[Number(button.dataset.inspect)]
    title.textContent = sample.title
    link.href = sample.url
    dialog.showModal()
    show(button.dataset.layout)
  })
  for (const button of controls) {
    button.addEventListener('click', () => {
      if (stage.dataset.layout !== button.dataset.layout) show(button.dataset.layout)
    })
  }
  dialog.addEventListener('close', () => running?.cancel())
  reduce.addEventListener('change', ({ matches }) => { if (matches) running?.cancel() })
}

const assemblyNotes = {
  wireframe: 'Block out the headline, visual, and primary action before styling the page.',
  hierarchy: 'Give the offer a clear headline, then make the next action easy to spot.',
  finish: 'Add color, imagery, and detail without letting them compete with the message.',
}

export function pageAssembly(assembly) {
  const controls = [...assembly.querySelectorAll('button[data-stage]')]
  const counter = assembly.querySelector('.assembly-number')
  const note = assembly.querySelector('.assembly-note')

  controls.forEach((button, index) => {
    button.addEventListener('click', () => {
      const stage = button.dataset.stage
      if (assembly.dataset.stage === stage) return
      assembly.dataset.stage = stage
      counter.textContent = `0${index + 1} / 03`
      note.textContent = assemblyNotes[stage]
      for (const option of controls) option.setAttribute('aria-pressed', String(option === button))
    })
  })
}
