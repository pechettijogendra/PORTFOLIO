import { animate, reduce } from './runtime.js'

export function riftTransition(rift) {
  const seam = rift.querySelector('.rift-seam')
  const replay = rift.querySelector('button')
  let drawing
  let observer
  function play() {
    if (reduce.matches) return
    observer?.disconnect()
    drawing?.cancel()
    rift.classList.remove('rift-open')
    void rift.offsetWidth
    rift.classList.add('rift-open')
    drawing = animate(seam, [
      { clipPath: 'inset(0 100% 0 0)', opacity: .2, transform: 'scaleY(.12)' },
      { clipPath: 'inset(0)', opacity: 1, transform: 'scaleY(1.45)', offset: .42 },
      { clipPath: 'inset(0)', opacity: 1, transform: 'scaleY(1.28)', offset: .7 },
      { clipPath: 'inset(0)', opacity: 1, transform: 'scaleY(1)' },
    ], { duration: 1340, easing: 'cubic-bezier(.19,.74,.26,1)' })
  }
  const sync = () => {
    replay.hidden = reduce.matches
    if (reduce.matches) {
      drawing?.cancel()
      rift.classList.remove('rift-open')
    }
  }
  sync()
  replay.addEventListener('click', play)
  reduce.addEventListener('change', sync)
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .58) play()
    }, { threshold: .58 })
    observer.observe(rift)
  }
}
