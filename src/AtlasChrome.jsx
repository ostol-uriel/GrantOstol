export function AtlasHeader({ sections, selectedId, onSelect, onReset }) {
  return (
    <header className="hud-bar">
      <span className="header-overline">A CATALOG OF SYSTEMS & EXPLORATION</span>
      <a
        className="wordmark"
        href="#overview"
        onClick={(event) => {
          event.preventDefault()
          onReset()
        }}
        aria-label="Return to atlas overview"
      >
        <span className="brand-seal">GO</span>
        <span>GRANT OSTOL <small>· ATLAS</small></span>
      </a>
      <nav className="hud-nav" aria-label="Portfolio regions">
        {sections.map((section, index) => (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            aria-current={selectedId === section.id ? 'page' : undefined}
            className={`hud-link ${selectedId === section.id ? 'hud-link-active' : ''}`}
          >
            <span>0{index + 1}</span>
            <span className="hud-piece" aria-hidden="true">{section.icon}</span>
            {section.nav}
          </button>
        ))}
      </nav>
    </header>
  )
}

export function AtlasFooter() {
  return (
    <div className="scene-footer">
      <span>CLICK A REGION, DRAG TO ROTATE THE ATLAS, OR SCROLL TO ZOOM</span>
      <span>LAT 14.5995° N &nbsp; LONG 120.9842° E</span>
    </div>
  )
}

