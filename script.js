const portfolioContent = {
  profile: {
    kicker: "NODE 01 / PROFILE",
    title: "Built to <em>connect.</em>",
    body: `<p class="panel-lead">I’m Grant Ostol, a Computer Science student specializing in Software Engineering at FEU Institute of Technology. I’m interested in dependable data systems, full-stack products, and the engineering behind useful tools.</p><p class="panel-kicker">EDUCATION</p><div class="detail-card"><span class="detail-meta">2023 — 2027 · MANILA</span><h3>B.S. Computer Science</h3><p>Software Engineering specialization at FEU Institute of Technology. Relevant coursework includes algorithms, databases, security, AI, operating systems, and compiler design.</p></div><p class="panel-kicker">HOW I WORK</p><p class="panel-lead">I like bringing architecture, careful implementation, and clear interfaces together. I enjoy collaborating with people who turn technical ideas into practical outcomes.</p>`
  },
  experience: {
    kicker: "NODE 02 / EXPERIENCE",
    title: "Work in <em>motion.</em>",
    body: `<p class="panel-lead">Engineering products and organizing people around meaningful technical work.</p><div class="detail-grid"><article class="detail-card"><span class="detail-meta">2025 — PRESENT</span><h3>Co-Founder, Lead Architect & Front-End Developer</h3><p>Dev Func: Kode Play. Co-founded a four-member team building database modernization pipelines, FinTech platforms, and full-stack apps. Built React and TypeScript dashboards and human-in-the-loop workflows for pipeline telemetry and schema audits up to 50,000 rows.</p></article><article class="detail-card"><span class="detail-meta">SEP — NOV 2026</span><h3>Externals Documentation Head</h3><p>FEU Tech CS Expo 2026. Worked on sponsorship analysis, partner documentation, venue inquiries, and committee tracking logs.</p></article><article class="detail-card"><span class="detail-meta">AUG 2025 — JAN 2026</span><h3>Vice President for External Affairs</h3><p>FEU Tech ACM Student Chapter. Managed partnerships and software licenses, and coordinated the student chapter website rollout.</p></article></div>`
  },
  projects: {
    kicker: "NODE 03 / SELECTED PROJECTS",
    title: "Ideas made <em>tangible.</em>",
    body: `<div class="toolkit-list"><article class="toolkit-row"><h3>G.R.A.S.Y.A. · Database modernization</h3><p>Designed event-driven PostgreSQL to MongoDB Atlas migration logic using Kafka, Debezium CDC, and BLAKE3 Merkle tree verification. Built a monitoring dashboard and human-in-the-loop circuit breaker to audit row integrity across data tiers up to 50,000 rows.</p></article><article class="toolkit-row"><h3>Mayari · Chrome extension</h3><p>Published on the Chrome Web Store. Integrates the Canvas REST API to sync courses, rank assignments, and send browser reminders with local state caching.</p></article><article class="toolkit-row"><h3>Tanglaw · FinTech</h3><p>Led a three-member team on a B2B matchmaking and CRM concept connecting export-grade MSMEs with institutional lenders, with auditable loan status tracking.</p></article><article class="toolkit-row"><h3>Hybrid Token-Efficient Routing Agent</h3><p>Co-developed a prompt-complexity router with Team Sinigang for the AMD Developer Hackathon: ACT II.</p></article><article class="toolkit-row"><h3>Ginhawa · AgriTech</h3><p>Designed a farmer-to-consumer marketplace concept with pricing tools, surplus redistribution, and crop-demand forecasting with Filipino dialect NLP support.</p></article></div>`
  },
  toolkit: {
    kicker: "NODE 04 / TOOLKIT",
    title: "Tools for <em>building.</em>",
    body: `<p class="panel-lead">A practical toolkit spanning software engineering, data systems, and applied AI.</p><div class="toolkit-list"><div class="toolkit-row"><h3>Languages & web</h3><p>Python · C++ · Java · SQL · TypeScript · JavaScript · React · HTML/CSS · MATLAB</p></div><div class="toolkit-row"><h3>Databases & data engineering</h3><p>PostgreSQL · MongoDB Atlas · Apache Kafka · Debezium CDC · data pipelines · BLAKE3 Merkle trees</p></div><div class="toolkit-row"><h3>Tools & infrastructure</h3><p>Docker · Git/GitHub · Linux · Postman · Figma · Vercel · Hostinger VPS · PowerShell</p></div><div class="toolkit-row"><h3>Methods & domains</h3><p>REST APIs · event-driven architecture · system design · computer vision · PyTorch · applied ML · Agile project management</p></div></div>`
  },
  recognition: {
    kicker: "NODE 05 / RECOGNITION",
    title: "Keep moving <em>forward.</em>",
    body: `<div class="toolkit-list"><div class="toolkit-row"><h3>PMI Project Management Ready™</h3><p>Project Management Institute · Mar 2026–Mar 2031</p></div><div class="toolkit-row"><h3>Information Technology Specialist in Python</h3><p>Certiport · Jul 2025–Jul 2030</p></div><div class="toolkit-row"><h3>2nd Place · Kode Kombat Hackathon</h3><p>FEU Tech ACM Student Chapter · Nov 2023</p></div><div class="toolkit-row"><h3>Featured Presenter · Ginhawa</h3><p>Design Thinking Summit, FEU Tech Innovation Center · Mar 2024</p></div><div class="toolkit-row"><h3>Participant · ACM Developer Week</h3><p>FEU Institute of Technology · May 2026</p></div></div>`
  }
};

const stage = document.querySelector(".map-stage");
const network = document.querySelector(".network");
const panel = document.querySelector(".detail-panel");
const panelTitle = document.querySelector("#panel-title");
const panelBody = document.querySelector("#panel-body");
const panelKicker = document.querySelector("#panel-kicker");
const closeButton = document.querySelector(".panel-close");
let lastTrigger = null;

document.querySelectorAll(".node").forEach((node) => {
  node.addEventListener("click", () => {
    const section = portfolioContent[node.dataset.section];
    if (!section) return;

    lastTrigger = node;
    document.querySelectorAll(".node").forEach((item) => item.setAttribute("aria-expanded", "false"));
    node.setAttribute("aria-expanded", "true");
    panelKicker.textContent = section.kicker;
    panelTitle.innerHTML = section.title;
    panelBody.innerHTML = section.body;

    const stageRect = stage.getBoundingClientRect();
    const rootRect = network.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const zoom = window.innerWidth <= 650 ? 1.7 : 1.55;
    const focusX = stageRect.left + stageRect.width / 2;
    const focusY = stageRect.top + stageRect.height * (window.innerWidth <= 650 ? 0.31 : 0.5);
    const rootX = rootRect.left + rootRect.width / 2;
    const rootY = rootRect.top + rootRect.height / 2;
    const nodeX = nodeRect.left + nodeRect.width / 2;
    const nodeY = nodeRect.top + nodeRect.height / 2;

    network.style.setProperty("--pan-x", `${focusX - rootX - (nodeX - rootX) * zoom}px`);
    network.style.setProperty("--pan-y", `${focusY - rootY - (nodeY - rootY) * zoom}px`);
    network.style.setProperty("--zoom", zoom);
    stage.classList.add("is-open");
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    window.setTimeout(() => closeButton.focus(), 100);
  });
});

function closePanel() {
  if (panel.hidden) return;
  panel.classList.remove("is-open");
  stage.classList.remove("is-open");
  network.style.setProperty("--pan-x", "0px");
  network.style.setProperty("--pan-y", "0px");
  network.style.setProperty("--zoom", "1");
  document.querySelectorAll(".node").forEach((node) => node.setAttribute("aria-expanded", "false"));
  window.setTimeout(() => {
    panel.hidden = true;
    if (lastTrigger) lastTrigger.focus();
  }, 400);
}

document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closePanel));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanel();
});

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
