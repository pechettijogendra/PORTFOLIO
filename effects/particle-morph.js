import { clamp, mobile, reduce, smooth, watchProgress } from './runtime.js'

const width = 490
const height = 202
const count = mobile.matches ? 740 : 2300
const turn = Math.PI * 2

function random(seed) {
  const phase = Math.sin(seed * 417.51 + 47.93) * 43758.5453
  return phase - Math.floor(phase)
}

const line = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const layers = [
  [[113, 65], [113, 103], [113, 141]], [[182, 45], [182, 84], [182, 122], [182, 161]],
  [[254, 63], [254, 104], [254, 144]], [[324, 46], [324, 86], [324, 124], [324, 160]], [[392, 72], [392, 135]],
]
const network = layers.slice(0, -1).flatMap((layer, index) => layer.flatMap((node) =>
  layers[index + 1].map((next) => [node, next])
))
const nodes = layers.flat()
const monogram = [
  [[161, 159], [161, 46]], [[161, 46], [225, 46]], [[225, 46], [248, 65]], [[248, 65], [248, 87]],
  [[248, 87], [226, 105]], [[226, 105], [161, 105]], [[278, 46], [336, 46]], [[324, 46], [324, 133]],
  [[324, 133], [308, 155]], [[308, 155], [274, 158]], [[274, 158], [252, 139]],
]

function database(i) {
  const layer = i % 5
  const angle = random(i) * turn
  const spread = layer === 0 ? .22 + Math.sqrt(random(i + 1)) * .78 : .97 + random(i + 1) * .065
  return [245 + 102 * spread * Math.cos(angle), 50 + Math.max(0, layer - 1) * 30 + 24 * spread * Math.sin(angle)]
}

function neural(i) {
  if (i % 3 === 0) {
    const [x, y] = nodes[i % nodes.length]
    const angle = random(i) * turn
    const distance = 4 + random(i + 1) * 7
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance]
  }
  return line(...network[i % network.length], random(i))
}

function chip(i) {
  const side = i % 4
  const pin = Math.floor(i / 4) % 10
  const size = 42 + 11 * (i % 3)
  const t = random(i)
  let lateral = (t * 2 - 1) * size
  let depth = size
  if (i % 5 < 2) {
    lateral = (pin - 4.5) * 12
    depth = 63 + t * (19 + random(pin) * 26)
  }
  const [x, y] = [[lateral, depth], [depth, lateral], [lateral, -depth], [-depth, lateral]][side]
  return [245 + x * 1.38, 101 + y * .85]
}

function initials(i) {
  const [x, y] = line(...monogram[i % monogram.length], random(i))
  return [x + (random(i + 5) - .5) * 8, y + (random(i + 9) - .5) * 8]
}

export function particleMorph(panel, descriptions) {
  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(2, 2)
  const shapePoints = [database, neural, chip, initials].map((sample) => Array.from({ length: count }, (_, i) => {
    if (i % 16 === 0) return [15 + random(i + 88) * 460, 13 + random(i + 32) * 176]
    return sample(i)
  }).sort(([a, b], [x, y]) => a + b * .44 - x - y * .44))
  const shapes = shapePoints.map((shape) => Float32Array.from(shape.flat()))
  const drift = Float32Array.from({ length: count }, (_, i) => random(i + 7) - .5)
  const points = new Float32Array(count * 2)

  const figure = panel.closest('figure')
  const note = document.createElement('p')
  note.className = 'morph-note'
  const controls = document.createElement('div')
  controls.className = 'morph-controls'
  controls.setAttribute('role', 'group')
  controls.setAttribute('aria-label', 'Data systems illustrations')
  const buttons = descriptions.map(({ label }, index) => {
    const button = document.createElement('button')
    button.className = 'mono'
    button.type = 'button'
    button.textContent = label
    button.addEventListener('click', () => select(index))
    controls.append(button)
    return button
  })
  figure.append(controls, note)
  const ink = getComputedStyle(panel).getPropertyValue('--particle-ink').trim()
  let lastProgress = 0
  let manualAt = null
  let active = -1
  let lastPosition = -1
  let frame = 0

  function label(index) {
    if (index === active) return
    active = index
    note.textContent = descriptions[index].note
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
  }

  function paint(from, to, progress) {
    const t = smooth(progress)
    const spread = Math.sin(t * Math.PI) * 34
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = ink
    for (let i = 0; i < count; i++) {
      const offset = i * 2
      const scatter = drift[i] * spread
      points[offset] = from[offset] + (to[offset] - from[offset]) * t + scatter
      points[offset + 1] = from[offset + 1] + (to[offset + 1] - from[offset + 1]) * t - scatter
      ctx.globalAlpha = i % 11 === 0 ? .94 : .34 + (i % 5) * .11
      const size = i % 11 === 0 ? 1.6 : .94
      ctx.fillRect(points[offset], points[offset + 1], size, size)
    }
  }

  function select(index) {
    manualAt = lastProgress
    label(index)
    cancelAnimationFrame(frame)
    frame = 0
    lastPosition = -1
    const destination = shapes[index]
    if (reduce.matches) return paint(destination, destination, 1)
    const origin = points.slice()
    const started = performance.now()
    function move(now) {
      frame = 0
      const bounds = panel.getBoundingClientRect()
      const visible = bounds.bottom > 0 && bounds.top < innerHeight
      const progress = visible && !reduce.matches ? clamp((now - started) / 720) : 1
      paint(origin, destination, progress)
      if (progress < 1) frame = requestAnimationFrame(move)
    }
    frame = requestAnimationFrame(move)
  }

  function render(position) {
    if (Math.abs(lastPosition - position) < .008) return
    lastPosition = position
    label(Math.round(position))
    const start = Math.floor(position)
    paint(shapes[start], shapes[Math.min(start + 1, shapes.length - 1)], position - start)
  }

  render(0)
  panel.replaceChildren(canvas)
  watchProgress(figure, (progress) => {
    lastProgress = progress
    if (manualAt !== null && Math.abs(progress - manualAt) < .22) return
    manualAt = null
    cancelAnimationFrame(frame)
    frame = 0
    if (!reduce.matches) render(clamp((progress - .13) / .73) * 3)
  })
}
