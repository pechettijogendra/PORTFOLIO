import { clamp, mobile, onceVisible, reduce } from './runtime.js'

export function liquidDistortion(title) {
  const text = title.firstElementChild
  const trigger = document.getElementById('hero-ripple')
  const hero = title.closest('.hero-body')
  const filter = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  filter.classList.add('liquid-filter')
  filter.setAttribute('aria-hidden', 'true')
  filter.innerHTML = `<defs><filter id="name-ripple" x="-15%" y="-30%" width="130%" height="160%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".016 .048" numOctaves="2" seed="17" result="water"/>
    <feDisplacementMap in="SourceGraphic" in2="water" scale="0" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs>`
  hero.append(filter)
  const displacement = filter.querySelector('feDisplacementMap')
  let loading = false
  let shader
  let frame = 0
  let strength = 0
  let lastHit = 0
  let hold = 0

  async function load() {
    if (loading || reduce.matches || !('ResizeObserver' in window)) return
    loading = true
    try {
      const url = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js'
      const THREE = await import(/* @vite-ignore */ url)
      await document.fonts?.ready
      if (title.isConnected) shader = attach(title, THREE)
    } catch {
      // The inline SVG ripple also works without the CDN or WebGL.
    }
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    strength = 0
    title.classList.remove('is-liquid-fallback')
  }

  function draw(now) {
    frame = 0
    if (reduce.matches) return stop()
    strength += ((now - lastHit < hold ? 1 : 0) - strength) * .13
    if (strength < .018) return stop()
    displacement.setAttribute('scale', ((25 + 14 * Math.sin(now * .012)) * strength).toFixed(1))
    frame = requestAnimationFrame(draw)
  }

  function ripple(point, impulse = false) {
    if (reduce.matches) return
    if (shader?.(point, impulse)) return stop()
    load()
    hold = impulse ? 440 : 155
    lastHit = performance.now()
    title.classList.add('is-liquid-fallback')
    if (!frame) frame = requestAnimationFrame(draw)
  }

  text.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'touch') ripple(event)
  }, { passive: true })
  text.addEventListener('pointerdown', (event) => ripple(event, true), { passive: true })
  trigger?.addEventListener('click', () => {
    const rect = text.getBoundingClientRect()
    ripple({ clientX: rect.left + rect.width * .5, clientY: rect.top + rect.height * .5 }, true)
  })
  const syncPreference = () => {
    if (trigger) trigger.hidden = reduce.matches
    if (reduce.matches) stop()
  }
  syncPreference()
  reduce.addEventListener('change', syncPreference)
  addEventListener('pagehide', stop)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop() }).observe(hero)
  }
  if (!mobile.matches) onceVisible(title, () => load())
}

function attach(title, THREE) {
  const text = title.firstElementChild
  const asset = document.createElement('canvas')
  const paint = asset.getContext('2d')
  if (!paint) return
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile.matches ? 1.2 : 1.6))
  renderer.setClearColor(0x000000, 0)
  const texture = new THREE.CanvasTexture(asset)
  const pointer = new THREE.Vector2(.5, .5)
  const target = pointer.clone()
  const uniforms = {
    label: { value: texture }, pointer: { value: pointer }, time: { value: 0 },
    strength: { value: 0 }, aspect: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 uvText;
      void main() { uvText = uv; gl_Position = vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D label;
      uniform vec2 pointer;
      uniform float strength, aspect, time;
      varying vec2 uvText;
      void main() {
        vec2 metric = vec2(aspect, 1.0);
        vec2 delta = (uvText - pointer) * metric;
        float dist = length(delta);
        float wave = sin(dist * 25.0 - time * 12.0) * exp(-dist * dist * 3.4);
        vec2 ray = delta / max(0.04, dist);
        vec2 uv = uvText + (ray * wave * 0.11 + vec2(0.0, sin(uvText.x * 28.0 + time * 5.0) * 0.018)) / metric * strength;
        if (min(uv.x, uv.y) < 0.0 || max(uv.x, uv.y) > 1.0) discard;
        gl_FragColor = texture2D(label, uv);
      }`,
  })
  const scene = new THREE.Scene()
  const geometry = new THREE.PlaneGeometry(2, 2)
  scene.add(new THREE.Mesh(geometry, material))
  const camera = new THREE.Camera()
  canvas.className = 'liquid-title'
  canvas.setAttribute('aria-hidden', 'true')
  title.append(canvas)
  const marker = document.createElement('i')
  marker.className = 'liquid-baseline'
  text.append(marker)

  let box
  let frame = 0
  let until = 0
  let visible = true
  let lost = false

  function resize() {
    const bounds = title.getBoundingClientRect()
    const span = text.getBoundingClientRect()
    if (text.getClientRects().length !== 1 || !span.width) {
      box = undefined
      stop()
      return
    }
    const pad = 20
    const width = Math.ceil(span.width + pad * 2)
    const height = Math.ceil(Math.max(bounds.height, span.height) + pad * 2)
    const x = span.left - bounds.left - pad
    const y = Math.min(0, span.top - bounds.top) - pad
    const dpr = renderer.getPixelRatio()
    const style = getComputedStyle(title)
    asset.width = width * dpr
    asset.height = height * dpr
    paint.scale(dpr, dpr)
    paint.fillStyle = style.color
    paint.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const label = text.textContent
    const spacing = parseFloat(style.letterSpacing) || 0
    const baseline = marker.getBoundingClientRect().top - bounds.top - y
    if ('letterSpacing' in paint) {
      paint.letterSpacing = `${spacing}px`
      paint.fillText(label, pad, baseline)
    } else {
      let cursor = pad
      for (const letter of label) {
        paint.fillText(letter, cursor, baseline)
        cursor += paint.measureText(letter).width + spacing
      }
    }
    texture.needsUpdate = true
    renderer.setSize(width, height)
    canvas.style.left = `${x}px`
    canvas.style.top = `${y}px`
    uniforms.aspect.value = width / height
    box = { x, y, width, height }
  }

  function stop() {
    until = 0
    uniforms.strength.value = 0
    cancelAnimationFrame(frame)
    frame = 0
    title.classList.remove('is-liquid')
  }

  function draw(now) {
    frame = 0
    if (!visible || lost || reduce.matches || !box) return stop()
    pointer.lerp(target, .19)
    const intensity = uniforms.strength.value
    const stirring = now < until
    uniforms.strength.value += ((stirring ? 1 : 0) - intensity) * .12
    if (!stirring && uniforms.strength.value < .022) return stop()
    uniforms.time.value = now * .001
    renderer.render(scene, camera)
    title.classList.add('is-liquid')
    frame = requestAnimationFrame(draw)
  }

  function ripple(event, impulse) {
    if (!visible || !box || lost || reduce.matches) return false
    const bounds = title.getBoundingClientRect()
    const x = (event.clientX - bounds.left - box.x) / box.width
    const y = (event.clientY - bounds.top - box.y) / box.height
    if (x < 0 || x > 1 || y < 0 || y > 1) return false
    until = performance.now() + (impulse ? 480 : 165)
    target.set(clamp(x), 1 - clamp(y))
    if (!frame) {
      pointer.copy(target)
      frame = requestAnimationFrame(draw)
    }
    return true
  }

  const onLoss = () => { lost = true; stop() }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) stop()
  }) : null
  const resizer = new ResizeObserver(resize)
  observer?.observe(title)
  resizer.observe(title)
  resize()
  canvas.addEventListener('webglcontextlost', onLoss)
  reduce.addEventListener('change', stop)
  mobile.addEventListener('change', stop)
  addEventListener('pagehide', ({ persisted }) => {
    stop()
    if (persisted) return
    observer?.disconnect()
    resizer.disconnect()
    reduce.removeEventListener('change', stop)
    mobile.removeEventListener('change', stop)
    texture.dispose()
    material.dispose()
    geometry.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  })
  return ripple
}
