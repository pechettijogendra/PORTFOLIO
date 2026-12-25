export const reduce = matchMedia('(prefers-reduced-motion: reduce)')
export const mobile = matchMedia('(max-width: 740px), (pointer: coarse)')
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(value, max))
export const smooth = (value) => value * value * (3 - 2 * value)

export function onceVisible(element, callback, threshold = 0.2) {
  if (!('IntersectionObserver' in window)) {
    callback()
    return
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    callback()
  }, { threshold })
  observer.observe(element)
}

let gsap
let scrollTrigger
let lenis
let frame = 0
const scrollEffects = new Set()

function updateEffect({ element, callback }) {
  const rect = element.getBoundingClientRect()
  if (rect.bottom <= 0 || rect.top >= innerHeight || !rect.height) return
  callback(clamp((innerHeight - rect.top) / (innerHeight + rect.height)), rect)
}

function scheduleScroll() {
  if (frame || reduce.matches) return
  frame = requestAnimationFrame(() => {
    frame = 0
    for (const effect of scrollEffects) updateEffect(effect)
  })
}

addEventListener('scroll', scheduleScroll, { passive: true })
addEventListener('resize', scheduleScroll, { passive: true })

export function watchProgress(element, callback) {
  scrollEffects.add({ element, callback })
  scheduleScroll()
}

export function animate(element, keyframes, options) {
  if (reduce.matches || !element.animate) return
  return element.animate(keyframes, options)
}

export function startMotionRuntime() {
  if (reduce.matches) return
  const load = (url) => import(/* @vite-ignore */ url)
  Promise.all([
    load('https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm'),
    load('https://cdn.jsdelivr.net/npm/gsap@3.13.0/ScrollTrigger.js/+esm'),
  ]).then(([core, plugin]) => {
    if (reduce.matches) return
    gsap = core.gsap
    scrollTrigger = plugin.ScrollTrigger ?? plugin.default
    if (!gsap || !scrollTrigger) return
    gsap.registerPlugin(scrollTrigger)
    scrollTrigger.create({ start: 0, end: 'max', onUpdate: scheduleScroll, onRefresh: scheduleScroll })
  }).catch(() => {})

  if (!mobile.matches) {
    load('https://cdn.jsdelivr.net/npm/lenis@1.3.17/dist/lenis.mjs').then(({ default: Lenis }) => {
      if (reduce.matches || mobile.matches) return
      lenis = new Lenis({ autoRaf: true, anchors: false, smoothWheel: true, stopInertiaOnNavigate: true })
      lenis.on('scroll', scheduleScroll)
    }).catch(() => {})
  }
}

reduce.addEventListener('change', ({ matches }) => {
  if (matches) {
    lenis?.destroy()
    lenis = undefined
  } else {
    scheduleScroll()
  }
})
addEventListener('pagehide', ({ persisted }) => {
  if (!persisted) lenis?.destroy()
})
