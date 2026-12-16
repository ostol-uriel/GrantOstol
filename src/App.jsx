import { useCallback, useEffect, useRef, useState } from 'react'
import AtlasScene from './AtlasScene.jsx'
import { AtlasHeader } from './AtlasChrome.jsx'

const expeditionProjects = [
  {
    id: 'grasya',
    title: 'G.R.A.S.Y.A.',
    label: 'DATABASE MODERNIZATION',
    description: 'An event-driven PostgreSQL to MongoDB modernization framework using Kafka, Debezium CDC, and BLAKE3 Merkle tree verification.',
    technologies: ['PostgreSQL', 'MongoDB', 'Kafka', 'Debezium CDC', 'BLAKE3'],
    href: 'https://dev-func-kode-play.vercel.app/',
    position: [0.2, -5.8],
    symbol: '⌬',
  },
  {
    id: 'optionpricer',
    title: 'OptionPricer-engine',
    label: 'QUANTITATIVE DEVELOPMENT',
    description: 'An options pricing project. Detailed models, instrument coverage, and validation information are still being added.',
    technologies: ['Details to be confirmed'],
    href: 'https://option-pricer-engine.vercel.app/',
    position: [4.1, -5.2],
    symbol: '◇',
  },
  {
    id: 'novagio',
    title: 'Novagio',
    label: 'COMPILER DESIGN',
    description: 'A compiler project. The language, parsing approach, and implementation details are still being added.',
    technologies: ['Details to be confirmed'],
    href: 'https://example.com/novagio',
    position: [6.6, -5.2],
    symbol: '⌘',
  },
  {
    id: 'token-monitoring',
    title: 'Token Monitoring API',
    label: 'API MONITORING',
    description: 'A token usage monitoring project. Implementation details and supported metrics are still being added.',
    technologies: ['Details to be confirmed'],
    href: 'https://example.com/token-monitoring',
    position: [9.1, -4.2],
    symbol: '≋',
  },
  {
    id: 'mayari',
    title: 'Mayari',
    label: 'CHROME EXTENSION',
    description: 'A Chrome extension that integrates the Canvas REST API to sync courses, rank assignments, and provide browser reminders with local caching.',
    technologies: ['Chrome Extension', 'Canvas REST API', 'Local Caching'],
    href: 'https://chromewebstore.google.com/search/mayari',
    position: [9.7, -2.2],
    symbol: '◉',
  },
  {
    id: 'tanglaw',
    title: 'Tanglaw',
    label: 'FINTECH CONCEPT',
    description: 'A B2B MSME-to-lender matchmaking and CRM platform concept with auditable loan-status tracking.',
    technologies: ['Product Design', 'CRM', 'Loan Status Tracking'],
    href: 'https://example.com/tanglaw',
    position: [8.8, -0.5],
    symbol: '⟡',
  },
]

const sections = [
  {
    id: 'manila', nav: 'Manila', label: 'MANILA · HOME PORT', position: [-1.5, 0.9], icon: '♛',
    title: 'A grounded beginning.', kicker: '01 / MANILA',
    content: <>
      <p className="panel-lead">I’m Grant Ostol, a Computer Science student specializing in Software Engineering at FEU Institute of Technology. I enjoy building reliable systems where data, product thinking, and clear interfaces meet.</p>
      <div className="info-card home-port-card">
        <div className="home-port-heading"><span className="home-port-mark" aria-hidden="true">♛</span><div><span className="mini-label">EDUCATION · 2023–2027</span><h3>B.S. Computer Science</h3></div></div>
        <p>FEU Institute of Technology<br/>Specialization in Software Engineering</p>
      </div>
      <div className="stack-card home-port-stack"><span className="mini-label">CORE STACK</span><p>React · TypeScript · JavaScript · Python · Java · C++ · SQL · Git/GitHub · Linux · HTML · PHP · MATLAB · NoSQL</p></div>
      <p className="section-note">Relevant coursework: Data Structures & Algorithms, Database Management Systems, Software Engineering, Information Assurance & Security, Artificial Intelligence, Operating Systems, and Compiler Design.</p>
    </>,
  },
  {
    id: 'workshop', nav: 'The Workshop', label: 'THE WORKSHOP', position: [-6.1, 4.6], icon: '♜',
    title: 'People make the work.', kicker: '02 / THE WORKSHOP',
    content: <>
      <p className="panel-lead">I work across architecture, front-end engineering, team coordination, and external partnerships.</p>
      <div className="info-card"><span className="mini-label">2025–PRESENT · DEV FUNC: KODE PLAY</span><h3>Co-Founder, Lead Architect & Front-End Developer</h3><p>Co-founded a four-member CS engineering team building database modernization pipelines, FinTech platforms, and full-stack applications. Built React and TypeScript dashboards and human-in-the-loop workflows for pipeline telemetry and schema audits across datasets up to 50,000 rows.</p></div>
      <div className="info-card"><span className="mini-label">SEP–NOV 2026 · FEU TECH CS EXPO</span><h3>Externals Documentation Head</h3><p>Supported sponsorship analysis, partner documentation, venue inquiries, and committee tracking logs.</p></div>
      <div className="info-card"><span className="mini-label">AUG 2025–JAN 2026 · FEU TECH ACM</span><h3>Vice President for External Affairs</h3><p>Managed partnerships and software licenses, and coordinated the student chapter website rollout.</p></div>
    </>,
  },
  {
    id: 'expeditions', nav: 'Expeditions', label: 'THE EXPEDITIONS', position: [3.9, -1.4], icon: '♞',
    title: 'Ideas made tangible.', kicker: '03 / EXPEDITIONS',
    content: null,
  },
  {
    id: 'instruments', nav: 'Instrument Room', label: 'THE INSTRUMENT ROOM', position: [-7.2, -4.1], icon: '♝',
    title: 'Tools for building.', kicker: '04 / THE INSTRUMENT ROOM',
    content: <div className="stack-list">
      <div className="stack-card"><span className="mini-label">BACKEND · DISTRIBUTED SYSTEMS</span><p>Python · Java · C++ · SQL · REST APIs · Apache Kafka · Debezium CDC · Event-Driven Architecture</p></div>
      <div className="stack-card"><span className="mini-label">FULL-STACK</span><p>React · TypeScript · JavaScript · HTML/CSS · Tailwind CSS</p></div>
      <div className="stack-card"><span className="mini-label">DATABASES · DATA INTEGRITY</span><p>PostgreSQL · MongoDB Atlas · Data Pipelines · BLAKE3 Merkle Trees · Data Reconciliation</p></div>
      <div className="stack-card"><span className="mini-label">DEVOPS · DESIGN · APPLIED AI</span><p>Docker · Git/GitHub · Linux · Vercel · Hostinger VPS · Postman · Figma · PyTorch · Computer Vision</p></div>
    </div>,
  },
  {
    id: 'archive', nav: 'The Archive', label: 'THE ARCHIVE', position: [-10.1, 0.7], icon: '♚',
    title: 'Milestones kept.', kicker: '05 / THE ARCHIVE',
    content: <div className="stack-list">
      <div className="stack-card"><span className="mini-label">PUBLICATION</span><h3>ICSEC 2026</h3><p>Publication entry ready for the paper title, authors, and link.</p></div>
      <div className="stack-card"><span className="mini-label">CERTIFICATION · 2026–2031</span><h3>PMI Project Management Ready™</h3><p>Project Management Institute</p></div>
      <div className="stack-card"><span className="mini-label">CERTIFICATION · 2025–2030</span><h3>IT Specialist in Python</h3><p>Certiport</p></div>
      <div className="stack-card"><span className="mini-label">NOV 2023</span><h3>2nd Place · Kode Kombat Hackathon</h3><p>FEU Tech ACM Student Chapter</p></div>
      <div className="stack-card"><span className="mini-label">MAR 2024</span><h3>Featured Presenter · Ginhawa</h3><p>Design Thinking Summit · FEU Tech Innovation Center</p></div>
      <div className="stack-card"><span className="mini-label">JUL 2026</span><h3>AMD Developer Hackathon: ACT II</h3><p>Co-developed a hybrid token-efficient LLM routing agent with Team Sinigang.</p></div>
    </div>,
  },
  {
    id: 'signal-tower', nav: 'The Signal Tower', label: 'THE SIGNAL TOWER', position: [8.7, 4.3], icon: '⌁',
    title: 'Let’s stay connected.', kicker: '06 / THE SIGNAL TOWER',
    content: <div className="stack-list">
      <p className="panel-lead">I’m open to conversations about software engineering, data systems, and collaborative projects.</p>
      <div className="stack-card">
        <span className="mini-label">CONTACT CHANNELS</span>
        <div className="contact-links">
          <a href="mailto:ostolgrant23@gmail.com" aria-label="Email ostolgrant23@gmail.com">Email <span aria-hidden="true">↗</span></a>
          <a href="https://github.com/ostol-uriel" target="_blank" rel="noopener noreferrer" aria-label="Grant Ostol on GitHub">GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/grant-ostol-6708b1247" target="_blank" rel="noopener noreferrer" aria-label="Grant Ostol on LinkedIn">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>,
  },
]

function ExpeditionOverview({ onSelectProject }) {
  return <div className="project-overview">
    <p className="panel-lead">Choose a project destination to explore the work in more detail.</p>
    <div className="project-grid" aria-label="Expedition projects">
      {expeditionProjects.map((project) => (
        <article className="project-card" key={project.id}>
          <span className="project-symbol" aria-hidden="true">{project.symbol}</span>
          <span className="mini-label">{project.label}</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="project-actions">
            <button type="button" onClick={() => onSelectProject(project.id)}>Explore project <span aria-hidden="true">→</span></button>
            <a href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} project`}><span>View project</span><span aria-hidden="true">↗</span></a>
          </div>
        </article>
      ))}
    </div>
  </div>
}

function ExpeditionProjectDetail({ project, onBack }) {
  return <div className="project-detail">
    <button type="button" className="project-back" onClick={onBack}><span aria-hidden="true">←</span> Back to Expeditions</button>
    <div className="project-detail-heading">
      <span className="project-detail-symbol" aria-hidden="true">{project.symbol}</span>
      <div><span className="mini-label">{project.label}</span><h3>{project.title}</h3></div>
    </div>
    <p className="panel-lead">{project.description}</p>
    <div className="project-tech">
      <span className="mini-label">TECHNOLOGIES</span>
      <div>{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
    </div>
    <a className="project-detail-link" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} project`}>
      View project <span aria-hidden="true">↗</span>
    </a>
  </div>
}

function ContentPanel({ section, project, onSelectProject, onBackToExpeditions, onClose, visible }) {
  if (!section) return null
  const panelTitle = project?.title ?? section.title
  const panelKicker = project?.label ?? section.kicker
  const content = section.id === 'expeditions'
    ? project
      ? <ExpeditionProjectDetail project={project} onBack={onBackToExpeditions} />
      : <ExpeditionOverview onSelectProject={onSelectProject} />
    : section.content

  return <aside className={`content-panel ${section.id === 'manila' ? 'content-panel-home' : ''} ${visible ? 'panel-visible' : ''}`} aria-labelledby="panel-title" aria-live="polite">
    <div className="panel-header"><div><span className="panel-kicker">{panelKicker}</span><h2 id="panel-title">{panelTitle}</h2></div><button type="button" className="close-button" onClick={onClose} aria-label="Back to atlas overview">×</button></div>
    <div className="panel-scroll">{content}</div>
    <div className="panel-footer"><span><i /> GRANT OSTOL · MANILA</span><button type="button" onClick={onClose}>BACK TO OVERVIEW <b>↙</b></button></div>
  </aside>
}

function PortraitDialog({ open, onClose }) {
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const dragRef = useRef(null)
  const [isMounted, setIsMounted] = useState(open)
  const [isVisible, setIsVisible] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (open) {
      setIsMounted(true)
      const animationFrame = requestAnimationFrame(() => setIsVisible(true))
      return () => cancelAnimationFrame(animationFrame)
    }

    setIsVisible(false)
    return undefined
  }, [open])

  useEffect(() => {
    if (!open || !isMounted) return undefined

    const previouslyFocused = document.activeElement
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus()
      }
    }
  }, [open, isMounted, onClose])

  const handlePointerDown = (event) => {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button'))) return
    const rect = dialogRef.current?.getBoundingClientRect()
    if (!rect) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: dragOffset.x,
      offsetY: dragOffset.y,
      left: rect.left - dragOffset.x,
      right: rect.right - dragOffset.x,
      top: rect.top - dragOffset.y,
      bottom: rect.bottom - dragOffset.y,
    }
    setIsDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const x = drag.offsetX + event.clientX - drag.startX
    const y = drag.offsetY + event.clientY - drag.startY
    setDragOffset({
      x: Math.min(Math.max(x, 16 - drag.left), window.innerWidth - 16 - drag.right),
      y: Math.min(Math.max(y, 16 - drag.top), window.innerHeight - 16 - drag.bottom),
    })
  }

  const finishDrag = () => {
    dragRef.current = null
    setIsDragging(false)
  }

  const handleTransitionEnd = (event) => {
    if (event.target === event.currentTarget && event.propertyName === 'opacity' && !open) {
      setIsMounted(false)
    }
  }

  if (!isMounted) return null

  return <div
    className={`portrait-dialog-backdrop ${isVisible ? 'portrait-dialog-open' : ''} ${isDragging ? 'portrait-dialog-dragging' : ''}`}
    aria-hidden={!open}
    onTransitionEnd={handleTransitionEnd}
    style={{
      '--portrait-drag-x': `${dragOffset.x}px`,
      '--portrait-drag-y': `${dragOffset.y}px`,
    }}
  >
    <section
      ref={dialogRef}
      className="portrait-dialog"
      role="dialog"
      aria-modal="false"
      aria-labelledby="portrait-dialog-title"
      aria-describedby="portrait-dialog-description"
    >
      <header
        className="portrait-dialog-header"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div><span className="mini-label">MANILA · HOME PORT</span><h2 id="portrait-dialog-title">Grant Gabriell Ostol</h2></div>
        <button ref={closeButtonRef} type="button" className="close-button" onClick={onClose} aria-label="Close portrait popup">×</button>
      </header>
      <div className="portrait-image-frame">
        <img src="/grant-portrait.jpg" alt="Grant Ostol" />
      </div>
      <p id="portrait-dialog-description" className="portrait-dialog-note">Grant Ostol · Manila</p>
    </section>
  </div>
}

export default function App() {
  const [selectedId, setSelectedId] = useState(null)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [portraitOpen, setPortraitOpen] = useState(false)
  const [mapWidth, setMapWidth] = useState(72)
  const [mapHeight, setMapHeight] = useState(92)
  const [mapControlsOpen, setMapControlsOpen] = useState(false)
  const selected = sections.find((section) => section.id === selectedId) ?? null
  const selectedProject = expeditionProjects.find((project) => project.id === selectedProjectId) ?? null
  const selectedSectionIndex = sections.findIndex((section) => section.id === selectedId)
  const selectedProjectIndex = expeditionProjects.findIndex((project) => project.id === selectedProjectId)
  const fieldNoteNumber = selectedProjectIndex >= 0
    ? `P${String(selectedProjectIndex + 1).padStart(2, '0')}`
    : selectedSectionIndex >= 0
      ? String(selectedSectionIndex + 1).padStart(2, '0')
      : '01'
  const fieldNoteLabel = selectedProject?.title ?? selected?.label ?? 'MANILA · PH'
  const selectSection = useCallback((id) => {
    setSelectedProjectId(null)
    setSelectedId(id)
    setPortraitOpen(id === 'manila')
  }, [])
  const selectProject = useCallback((id) => {
    setSelectedId('expeditions')
    setSelectedProjectId(id)
    setPortraitOpen(false)
  }, [])
  const backToExpeditions = useCallback(() => setSelectedProjectId(null), [])
  const resetAtlas = useCallback(() => {
    setSelectedProjectId(null)
    setSelectedId(null)
    setPortraitOpen(false)
  }, [])
  const closePortrait = useCallback(() => setPortraitOpen(false), [])

  return <div
    className="app-shell min-h-screen overflow-hidden text-[#f0e7d5]"
    style={{
      '--map-width': `${mapWidth}vw`,
      '--map-height': `${mapHeight}vh`,
    }}
  >
    <AtlasHeader sections={sections} selectedId={selectedId} onSelect={selectSection} onReset={resetAtlas} />

    <main id="overview" className="scene-wrap">
      <div className="scene-caption"><h1>Charting a path through <em>ideas.</em></h1></div>
      <div className="map-frame">
        <AtlasScene sections={sections} projects={expeditionProjects} selected={selected} activeProject={selectedProject} onSelect={selectSection} onSelectProject={selectProject} onReset={resetAtlas} />
        <div className="map-stamp" aria-hidden="true"><span>FIELD NOTES</span><strong>{fieldNoteNumber}</strong><small>{fieldNoteLabel}</small></div>
        <div className={`map-size-controls ${mapControlsOpen ? 'map-size-controls-open' : ''}`}>
          <button
            type="button"
            className="map-size-toggle"
            onClick={() => setMapControlsOpen((open) => !open)}
            aria-expanded={mapControlsOpen}
            aria-controls="map-size-panel"
            aria-label={mapControlsOpen ? 'Hide map size controls' : 'Show map size controls'}
          >
            <span aria-hidden="true">✥</span>
          </button>
          <div id="map-size-panel" className="map-size-panel" aria-label="Map size controls">
            <label>
              <span>Width</span>
              <input
                type="range"
                min="60"
                max="100"
                value={mapWidth}
                onChange={(event) => setMapWidth(Number(event.target.value))}
                aria-label="Map width"
              />
              <output>{mapWidth}%</output>
            </label>
            <label>
              <span>Height</span>
              <input
                type="range"
                min="60"
                max="100"
                value={mapHeight}
                onChange={(event) => setMapHeight(Number(event.target.value))}
                aria-label="Map height"
              />
              <output>{mapHeight}%</output>
            </label>
          </div>
        </div>
      </div>
      <ContentPanel section={selected} project={selectedProject} onSelectProject={selectProject} onBackToExpeditions={backToExpeditions} visible={Boolean(selected)} onClose={resetAtlas} />
    </main>
    <PortraitDialog open={portraitOpen} onClose={closePortrait} />
  </div>
}
