import { clamp, mobile, reduce, smooth, watchProgress } from './runtime.js'

export function walkthroughZoom(section, milestones) {
  const portals = [...section.querySelectorAll('.doorway')]
  const route = section.querySelector('#walkthrough-milestones')
  const steps = milestones.map((label, index) => {
    const item = document.createElement('li')
    item.textContent = label
    route.append(item)
    const sign = document.createElement('span')
    sign.className = 'doorway-sign mono'
    sign.textContent = label
    portals[index].append(sign)
    return item
  })

  let current = -1

  function render(travel) {
    const camera = travel * portals.length
    const nearest = Math.min(steps.length - 1, Math.floor(camera + .12))
    if (nearest !== current) {
      steps.forEach((step, index) => {
        if (index === nearest) step.setAttribute('aria-current', 'step')
        else step.removeAttribute('aria-current')
      })
      current = nearest
    }
    portals.forEach((portal, index) => {
      const depth = camera - index
      const scale = Math.min(mobile.matches ? 4.6 : 8, Math.exp(depth * (depth > 0 ? 1.55 : .77)))
      const fade = 1 - smooth(clamp((depth - .42) / .69))
      const opacity = Math.max(.09, 1 - Math.max(0, -depth) * .24) * fade
      portal.style.setProperty('--portal-scale', scale.toFixed(3))
      portal.style.setProperty('--portal-alpha', opacity.toFixed(3))
      portal.style.setProperty('--sign-alpha', index === nearest ? fade.toFixed(3) : '0')
    })
  }

  section.classList.add('walkthrough-ready')
  render(0)
  watchProgress(section, (_, rect) => {
    const travel = clamp((innerHeight * .80 - rect.top) / (innerHeight * .66 + rect.height * .08))
    render(travel * .94)
  })
  reduce.addEventListener('change', ({ matches }) => { if (matches) render(0) })
}
