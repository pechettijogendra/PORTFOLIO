import { demoLibrary, diagramFrames, faqs, person, process, services, skills } from './data.js'
import { icon } from './icons.js'
import { startMotionRuntime } from './effects/runtime.js'
import { dotMatrix } from './effects/dot-matrix.js'
import { liquidDistortion } from './effects/liquid-distortion.js'
import { particleMorph } from './effects/particle-morph.js'
import { recordWall } from './effects/record-wall.js'
import { riftTransition } from './effects/rift-transition.js'
import { floralScramble } from './effects/floral-scramble.js'
import { gridCollage } from './effects/grid-collage.js'
import { bookFlip } from './effects/book-flip.js'
import { warpedGrid } from './effects/warped-grid.js'
import { walkthroughZoom } from './effects/walkthrough-zoom.js'
import { draftingLens, layoutLoupe, pageAssembly } from './effects/design-interactions.js'

if (import.meta.hot) {
  const heroFont = document.createElement('link')
  heroFont.rel = 'stylesheet'
  heroFont.href = './hero-font.preview.css'
  document.head.append(heroFont)
}

const byId = (id) => document.getElementById(id)
const html = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])
const number = (index) => String(index + 1).padStart(2, '0')
const icons = {
  arrow: icon('arrow-right-up'),
  plus: icon('plus-default'),
  down: icon('download-bar-down'),
  copy: icon('copy-default'),
}

for (const element of document.querySelectorAll('[data-person]')) {
  element.textContent = person[element.dataset.person]
}

const whatsappNumber = person.whatsapp?.replace(/\D/g, '')
const whatsappUrl = whatsappNumber && `https://wa.me/${whatsappNumber}`
if (whatsappUrl) {
  byId('hero-whatsapp').href = whatsappUrl
  byId('hero-whatsapp').removeAttribute('aria-describedby')
  byId('whatsapp-note').hidden = true
}

const projectType = byId('contact-form').elements.project
for (const { name } of services) {
  const label = `Landing page — ${name}`
  projectType.add(new Option(label, label), projectType.options[projectType.options.length - 2])
}

byId('service-grid').innerHTML = services.map(({ name, price, features }, index) => `
  <article class="service-card">
    <div class="service-label mono"><span>Package ${number(index)}</span><span aria-hidden="true">/</span></div>
    <h3>${html(name)}</h3>
    <p class="service-price">${html(price)}</p>
    <ul>${features.map((feature) => `<li>${html(feature)}</li>`).join('')}</ul>
    <a class="project-open" href="#contact" data-package="${html(name)}">Ask about ${html(name)} ${icons.arrow}</a>
  </article>
`).join('')

byId('service-grid').addEventListener('click', (event) => {
  const link = event.target.closest('[data-package]')
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    projectType.value = `Landing page — ${link.dataset.package}`
  }
})

const demoGrid = byId('demo-grid')
demoGrid.innerHTML = demoLibrary.map(({ title, category, platform, url, screenshot, alt, mobileScreenshot, mobileAlt, description }, index) => `
  <article class="sample-card project-card" data-platform="${html(platform)}">
    <figure>
      <div class="sample-frame">
        <button class="sample-view" type="button" data-inspect="${index}" data-layout="desktop" aria-haspopup="dialog" aria-label="Inspect desktop layout: ${html(title)}">
          <span class="mono" aria-hidden="true">Desktop ${icons.plus}</span>
          <img src="${html(screenshot)}" alt="${html(alt)}" width="1120" height="700" loading="lazy" decoding="async" />
        </button>
        <button class="sample-view sample-view--mobile" type="button" data-inspect="${index}" data-layout="mobile" aria-haspopup="dialog" aria-label="Inspect mobile layout: ${html(title)}">
          <span class="mono" aria-hidden="true">Mobile ${icons.plus}</span>
          <img src="${html(mobileScreenshot)}" alt="${html(mobileAlt)}" width="390" height="780" loading="lazy" decoding="async" />
        </button>
      </div>
      <figcaption class="mono"><span>${html(platform)} / ${html(category)}</span><span>Demo ${number(index)}</span></figcaption>
    </figure>
    <h3>${html(title)}</h3>
    <p>${html(description)}</p>
    <div class="demo-actions">
      <a class="project-open" href="${html(url)}" target="_blank" rel="noopener noreferrer" aria-label="View live demo: ${html(title)} (opens in a new tab)">View live demo ${icons.arrow}</a>
      <button class="project-open" type="button" data-notes="${index}" aria-haspopup="dialog" aria-label="Demo notes: ${html(title)}">Demo notes ${icons.plus}</button>
    </div>
  </article>
`).join('')

const demoFilters = byId('demo-filters')
const platforms = ['All', ...new Set(demoLibrary.map(({ platform }) => platform))]
demoFilters.innerHTML = platforms.map((platform, index) => `<button class="filter-button" type="button" data-filter="${html(platform)}" aria-pressed="${index === 0}">${html(platform)}</button>`).join('')
const demoCards = [...demoGrid.children]
const collage = gridCollage(demoGrid)

function filterDemos(platform) {
  let count = 0
  for (const card of demoCards) {
    card.hidden = platform !== 'All' && card.dataset.platform !== platform
    if (!card.hidden) count++
  }
  for (const button of demoFilters.children) button.setAttribute('aria-pressed', String(button.dataset.filter === platform))
  byId('demo-count').textContent = `${String(count).padStart(2, '0')} ${count === 1 ? 'demo' : 'demos'}`
}

demoFilters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]')
  if (!button || button.getAttribute('aria-pressed') === 'true') return
  const previous = collage.capture()
  filterDemos(button.dataset.filter)
  collage.rearrange(previous)
})
filterDemos('All')

const openBook = bookFlip(byId('project-dialog'))
demoGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-notes]')
  if (!button) return
  const { title, category, platform, description, url } = demoLibrary[Number(button.dataset.notes)]
  openBook({
    title,
    overview: html(description),
    status: html(platform),
    notes: [
      ['Project type', html(category)],
      ['Live site', `<a href="${html(url)}" target="_blank" rel="noopener noreferrer">Open ${html(title)} (new tab) ${icons.arrow}</a>`],
    ],
  })
})

byId('process-list').innerHTML = process.map(([label, detail], index) => `
  <li>
    <div class="process-index mono"><span>${number(index)}</span>${index < process.length - 1 ? icon('arrow-right') : ''}</div>
    <h3>${html(label)}</h3>
    <p>${html(detail)}</p>
  </li>
`).join('')

byId('faq-list').innerHTML = faqs.map(([question, answer], index) => `
  <details>
    <summary><span class="faq-number mono" aria-hidden="true">${number(index)}</span>${html(question)} ${icons.plus}</summary>
    <p>${html(answer)}</p>
  </details>
`).join('')

byId('about-facts').innerHTML = [
  ['Based in', person.location],
  ['Graduating', person.graduation],
  ['College', person.college ?? 'Not provided'],
].map(([label, value]) => `<div><dt class="mono">${html(label)}</dt><dd>${html(value)}</dd></div>`).join('')

if (person.resume) {
  byId('resume-action').innerHTML = `<a class="action action-outline" href="${html(person.resume)}" download>${icons.down} Download resume</a>`
} else {
  byId('resume-action').innerHTML = '<p class="availability mono"><i></i> Resume PDF not provided</p>'
}

function databaseDiagram() {
  const points = []
  for (let layer = 0; layer < 4; layer += 1) {
    const y = 57 + layer * 31
    for (let i = 0; i < 88; i += 1) {
      const angle = i * Math.PI * 2 / 88
      points.push(`<circle cx="${(245 + 100 * Math.cos(angle)).toFixed(1)}" cy="${(y + 25 * Math.sin(angle)).toFixed(1)}" r="${i % 5 === 0 ? 1.4 : 0.75}" opacity="${Math.sin(angle) > 0 ? 0.92 : 0.43}"/>`)
    }
    if (layer === 0) {
      for (let ring = 1; ring < 7; ring += 1) {
        for (let i = 0; i < 9 * ring; i += 1) {
          const angle = i * Math.PI * 2 / (9 * ring) + ring
          points.push(`<circle cx="${(245 + ring * 14 * Math.cos(angle)).toFixed(1)}" cy="${(y + ring * 3.5 * Math.sin(angle)).toFixed(1)}" r="0.9" opacity="${0.25 + (i % 5) * 0.12}"/>`)
        }
      }
    }
  }
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 101 + 29) % 452 + 19
    const y = (i * 73 + 19) % 184 + 7
    if (x < 140 || x > 350 || y < 28 || y > 177) {
      points.push(`<circle cx="${x}" cy="${y}" r="${i % 8 === 0 ? 1.25 : 0.65}" opacity="${0.18 + (i % 4) * 0.13}"/>`)
    }
  }
  return `<svg viewBox="0 0 490 202" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width=".65" opacity=".36">
      <path d="M26 89h65l23 23h31m200-26h38l17-18h59M245 25V11m0 165v17M116 42h20m-10-10v20m235 115h20m-10-10v20"/>
      <path d="M145 57v93m200-93v93"/>
      <path d="M102 150h24m-12-12v24m270-115h24m-12-12v24" opacity=".5"/>
    </g><g fill="currentColor">${points.join('')}</g>
  </svg>`
}

byId('data-diagram').innerHTML = databaseDiagram()

byId('skill-grid').innerHTML = skills.map((skill, index) => `
  <details class="skill-card skill-${index + 1}">
    <summary>
      <span class="record-art" aria-hidden="true">
        <span class="record-no mono">SIDE ${String.fromCharCode(65 + index)}</span>
        <span class="record-disc"><span>${number(index)}</span></span>
        <span class="record-corner">${icons.plus}</span>
      </span>
      <span class="skill-type mono">${html(skill.type)}</span>
      <span class="skill-title">${html(skill.title)} <span class="skill-expand">${icons.plus}</span></span>
      <span class="skill-topics">${skill.topics.map(html).join(' / ')}</span>
    </summary>
    <p>${html(skill.detail)}</p>
  </details>
`).join('')

const milestones = [
  { label: 'Internship', title: person.experience.title, detail: person.experience.duration },
  { label: 'Current learning', title: 'Learning roadmap', detail: person.learning.length ? person.learning.join(', ') : 'Topics not provided', note: 'Focus: GPU computing' },
  { label: person.graduation, title: 'Expected graduation', detail: 'B.Tech in Data Science', note: 'Target: GPU computing roles' },
]

byId('timeline').innerHTML = milestones.map((milestone) => `<li>
  <span class="timeline-node" aria-hidden="true"></span>
  <p class="timeline-label mono">${html(milestone.label)}</p>
  <h3>${html(milestone.title)}</h3>
  <p>${html(milestone.detail)}</p>
  ${milestone.note ? `<span class="placeholder">${html(milestone.note)}</span>` : ''}
</li>`).join('')

byId('contact-actions').innerHTML = `
  <a class="email-link" id="email-link" href="mailto:${html(person.email)}">${html(person.email)} ${icons.arrow}</a>
  <button class="action action-outline copy-button" id="copy-email" type="button">${icons.copy} Copy email</button>
`

byId('contact-socials').innerHTML = [
  ['WhatsApp', whatsappUrl], ['LinkedIn', person.linkedin], ['GitHub', person.github], ['Resume', person.resume],
].map(([label, url]) =>
  `<li>${url
    ? `<a href="${html(url)}">${label} ${icons.arrow}</a>`
    : `<span>${label} <span class="placeholder">Not provided</span></span>`}</li>`
).join('')

byId('copy-email').addEventListener('click', async () => {
  const status = byId('copy-status')
  status.textContent = ''
  try {
    await navigator.clipboard.writeText(person.email)
    status.textContent = 'Email copied to clipboard.'
  } catch {
    status.textContent = 'Couldn’t copy automatically. Select and copy the email address, or open it in your mail app.'
  }
})

const contactForm = byId('contact-form')
contactForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const fields = new FormData(contactForm)
  const get = (name) => String(fields.get(name) ?? '').trim()
  const name = get('name')
  const message = get('message')
  const status = byId('contact-form-status')
  if (!name || !message) {
    status.textContent = 'Please enter your name and a message.'
    contactForm.elements[name ? 'message' : 'name'].focus()
    return
  }
  const subject = `Portfolio inquiry: ${get('project')}`
  const body = [
    `Name: ${name}`,
    `Email: ${get('email')}`,
    `Project: ${get('project')}`,
    `Budget: ${get('budget') || 'Not specified'}`,
    '',
    message,
  ].join('\r\n')
  status.textContent = 'If your email app didn’t open, use the direct email address.'
  window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})
contactForm.querySelector('[type="submit"]').disabled = false

dotMatrix(document.querySelector('.hero-body'), person.name)
liquidDistortion(byId('hero-name'))
particleMorph(byId('data-diagram'), diagramFrames)
recordWall(byId('skill-grid'))
riftTransition(byId('project-rift'))
floralScramble(document.querySelectorAll('.section h2'))
warpedGrid(document.querySelector('.roadmap'))
walkthroughZoom(document.querySelector('.walkthrough'), [...milestones.map(({ label }) => label), 'Contact'])
draftingLens(byId('drafting-lens'))
layoutLoupe(demoGrid, byId('layout-dialog'), demoLibrary)
pageAssembly(byId('page-assembly'))
startMotionRuntime()
