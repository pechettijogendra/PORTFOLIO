// Replace null values with confirmed details. Missing values remain labeled on the page.
export const person = {
  name: 'P. Jogendra',
  location: 'India',
  degree: 'B.Tech / Data Science',
  graduation: 'May 2028',
  college: null,
  email: 'pechettijogendra@gmail.com',
  whatsapp: null, // International number, including the country code.
  github: null,
  linkedin: null,
  resume: null,
  goalLabel: 'Seeking internships & placements',
  about: 'I’m a third-year B.Tech Data Science student in India, graduating in May 2028. My focus areas are data engineering, NLP/LLMs, and GPU and Edge AI. I’m looking for internships and placements, with the goal of working in GPU computing.',
  contact: 'I’m also open to Data Science internships and placements, especially opportunities in GPU computing.',
  experience: { title: 'Data Science Internship at ELewayte', duration: '2 months' },
  learning: [],
}

export const services = [
  { name: 'Basic', price: '₹3,000', features: ['Up to 5 sections', '1 revision'] },
  { name: 'Standard', price: '₹6,000', features: ['Up to 8 sections', 'Contact form', '2 revisions'] },
  { name: 'Premium', price: '₹12,000', features: ['Everything in Standard', 'Copywriting', 'Animations', 'Analytics'] },
]

const demoScreens = import.meta.glob('./assets/library/*.webp', { eager: true, query: '?url', import: 'default' })

export const demoLibrary = [
  {
    id: 'jogendrav0', title: 'Techstrat Portfolio', platform: 'Superdesign', category: 'Portfolio',
    url: 'https://jogendrav0.superdesign.cloud',
    description: 'An editorial portfolio for Data Science and AI, with bold typography and a project showcase.',
  },
  {
    id: 'islandv1', title: 'Islebound: Last Light', platform: 'Superdesign', category: 'Interactive experience',
    url: 'https://islandv1.superdesign.cloud',
    description: 'An island survival experience with an explorable landscape and an in-game status display.',
  },
  {
    id: 'ascent', title: 'ASCENT: Falling Sky', platform: 'Superdesign', category: 'Game landing page',
    url: 'https://ascent.superdesign.cloud',
    description: 'A mobile game landing page with feature highlights, game modes, and a download section.',
  },
  {
    id: 'jogendra', title: 'Portal Record Label', platform: 'Superdesign', category: 'Brand website',
    url: 'https://jogendra.superdesign.cloud/',
    description: 'A record-label site with a scroll-driven portal, an interactive catalogue, and an artist roster.',
  },
  {
    id: 'real-o-matic', title: 'TruthLens', platform: 'Lovable', category: 'AI web app',
    url: 'https://real-o-matic.lovable.app/',
    description: 'An AI-assisted fact-checking interface for reviewing news articles and credibility signals.',
  },
  {
    id: 'glade-trial', title: 'NOVA', platform: 'Interactive prototype', category: 'Productivity dashboard',
    url: 'https://glade-trial-81308901.figma.site',
    description: 'A personal dashboard for managing tasks, running focus timers, and checking daily activity.',
  },
  {
    id: 'piece-string', title: 'P. Jogendra Portfolio', platform: 'Portfolio concept', category: 'Portfolio',
    url: 'https://piece-string-57183306.figma.site',
    description: 'A dark, typographic Data Science portfolio with interactive layouts and project navigation.',
  },
].map((demo) => ({
  ...demo,
  screenshot: demoScreens[`./assets/library/${demo.id}-desktop.webp`],
  mobileScreenshot: demoScreens[`./assets/library/${demo.id}-mobile.webp`],
  alt: `Desktop view of ${demo.title}`,
  mobileAlt: `Mobile view of ${demo.title}`,
}))

export const process = [
  ['Discuss', 'Define your audience, offer, and whether you need a prototype or website files.'],
  ['Design', 'I explore layouts in modern design tools for you to review.'],
  ['Build', 'Prepare the agreed deliverable and check the desktop and mobile layouts.'],
  ['Revise', 'Send consolidated feedback for each included round.'],
  ['Launch', 'Check links and any included forms, then hand over the approved files. Publishing is by agreement.'],
]

export const faqs = [
  ['How long does delivery take?', 'I’ll confirm a timeline before we start. It depends on the package, when your content is ready, and how quickly we can review feedback.'],
  ['How does payment work?', 'A 50% advance reserves the project. The remaining 50% is due before launch or handoff.'],
  ['How many revisions are included?', 'Basic includes one revision round. Standard and Premium include two. We’ll agree on the scope and price of any extra rounds before I start them.'],
  ['What will I receive at handoff?', 'We’ll agree upfront on whether you need a UI/UX prototype or website files. I’ll deliver the agreed files as a ZIP or use another format that suits the project. Publishing is included only if we agree to it.'],
  ['Are domain and hosting costs included?', 'No. Domain registration and hosting are separate. We’ll review costs before you choose a provider, or use your existing setup if it fits.'],
]

export const skills = [
  { title: 'Programming & querying', topics: ['Python', 'SQL'], type: 'Skill set', detail: 'My listed tools for programming and working with data.' },
  { title: 'Data engineering', topics: ['Data pipelines'], type: 'Focus area', detail: 'I’m interested in how data is collected, transformed, and prepared for analysis.' },
  { title: 'Language AI', topics: ['NLP', 'LLMs'], type: 'Focus area', detail: 'Natural language processing and large language models are part of my Data Science focus.' },
  { title: 'Accelerated computing', topics: ['GPU', 'Edge AI'], type: 'Focus area', detail: 'I’m aiming for GPU computing roles, with an interest in Edge AI.' },
]

export const diagramFrames = [
  { label: 'Database', note: 'Data engineering: organizing data for the systems that use it.' },
  { label: 'Neural net', note: 'NLP and LLMs: working with the patterns and structure of language.' },
  { label: 'GPU chip', note: 'GPU and Edge AI: a focus on how and where models run.' },
  { label: 'PJ', note: 'P. Jogendra · B.Tech Data Science · May 2028.' },
]
