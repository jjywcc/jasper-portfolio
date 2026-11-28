// Interactive AI Concierge (⌘K / Ask Jasper) + 6-World Exploration Progress Tracker
export function mountCosmosPlayground({ sections, onJumpChapter, onOpenChapter, onOpenStarMap, onCycleLighting }) {
  let saved = [0];
  try {
    const raw = JSON.parse(sessionStorage.getItem('jasper_visited_worlds') || '[0]');
    if (Array.isArray(raw) && raw.length) saved = raw;
  } catch {}
  const visited = new Set(saved);
  function persistVisited() {
    try { sessionStorage.setItem('jasper_visited_worlds', JSON.stringify([...visited])); } catch {}
  }

  // 1. Floating bottom-left Ask Jasper pill + 6-world exploration constellation
  const dock = document.createElement('div');
  dock.id = 'cosmosPlaygroundBar';
  dock.innerHTML = `
    <button type="button" id="askJasperBtn" class="pg-pill" aria-haspopup="dialog" aria-label="Open Ask Jasper interactive guide">
      <span class="pg-dot" aria-hidden="true"></span>
      <span>Ask Jasper</span>
      <kbd>⌘K</kbd>
    </button>
    <button type="button" id="lightingMoodBtn" class="pg-pill pg-subtle" aria-label="Switch 3D studio lighting mood">
      <span>Light: Obsidian Gold</span>
    </button>
    <div id="orbitProgressDots" class="pg-progress" title="Worlds explored">
      ${sections.map((s, i) => `<button type="button" class="pg-star${i === 0 ? ' is-visited' : ''}" data-idx="${i}" aria-label="Jump to ${s.name}" title="${s.name}"></button>`).join('')}
      <span id="orbitProgressText">1/6</span>
    </div>
  `;
  document.body.append(dock);

  // 1b. Bottom-center 2D Animated Little Explorer Starship Progress Track (lights up every chapter visited!)
  const shipBar = document.createElement('nav');
  shipBar.id = 'starshipTrackBar';
  shipBar.setAttribute('aria-label', 'Portfolio chapters flight tracker');
  shipBar.innerHTML = `
    <div class="ship-header-meta"><span id="shipExploredCount">1 / 6 EXPLORED</span><span>CLICK ANY STAR TO FLY</span></div>
    <div class="ship-track-line" aria-hidden="true"></div>
    <div class="ship-pilot" id="shipPilot2D" aria-hidden="true">
      <svg viewBox="0 0 56 28" width="52" height="26">
        <g class="ship-flame">
          <ellipse cx="9" cy="14" rx="8" ry="3.0" fill="rgba(248,208,128,0.85)"/>
          <ellipse cx="5" cy="14" rx="4.5" ry="1.6" fill="#fff6db"/>
        </g>
        <path d="M15 14 C21 6, 36 6, 48 14 C36 22, 21 22, 15 14 Z" fill="#161b26" stroke="#e4c98e" stroke-width="1.5"/>
        <circle cx="31" cy="13" r="4.6" fill="#25344a" stroke="#fff3d6" stroke-width="1.1"/>
        <circle cx="31" cy="12" r="2.1" fill="#fff3d6"/>
        <path d="M20 7 L14 2 L19 11 Z M20 21 L14 26 L19 17 Z" fill="#c9ae7e"/>
      </svg>
    </div>
    <div class="ship-stops">
      ${sections.map((s, i) => `<button type="button" class="ship-stop${visited.has(i) ? ' is-visited' : ''}${i === 0 ? ' is-current' : ''}" data-ship-idx="${i}" title="${s.name}"><span class="ship-dot"></span><small>${s.name.split(' ')[0]}</small></button>`).join('')}
    </div>
  `;
  document.body.append(shipBar);
  const shipPilot = shipBar.querySelector('#shipPilot2D');
  const shipStops = [...shipBar.querySelectorAll('.ship-stop')];
  shipStops.forEach(btn => {
    btn.onclick = () => onJumpChapter(Number(btn.dataset.shipIdx));
  });

  // 2. Luxury Obsidian-Glass Command & Q&A Modal
  const modal = document.createElement('dialog');
  modal.id = 'jasperConcierge';
  modal.setAttribute('aria-label', 'Ask Jasper Interactive Guide');
  modal.innerHTML = `
    <div class="concierge-shell">
      <header class="concierge-head">
        <div>
          <span class="concierge-eyebrow">INTERACTIVE PORTFOLIO CONCIERGE · JASPER</span>
          <h3>Ask anything or jump straight to a 3D demo</h3>
        </div>
        <button type="button" id="closeConcierge" aria-label="Close guide">ESC</button>
      </header>
      <div class="concierge-input-row">
        <input id="conciergeInput" type="text" placeholder="Try: 'Unity games', 'AI courses', 'QA demo', 'Star map', 'Hong Kong'…" autocomplete="off" />
        <button type="button" id="conciergeSend">Ask</button>
      </div>
      <div class="concierge-chips">
        <button type="button" data-q="What are you studying at SFU?">AI Studies</button>
        <button type="button" data-q="Show me your Unity 3D games">Unity Games</button>
        <button type="button" data-q="Run the Work Experience QA demo">Live QA Demo</button>
        <button type="button" data-q="Run the Statistics 3D simulation">3D Stats Demo</button>
        <button type="button" data-q="How did you build this 3D website?">Tech Stack</button>
        <button type="button" data-q="Open the 3D Star Map">Open Star Map</button>
      </div>
      <div id="conciergeAnswer" class="concierge-answer" role="status">
        <p><strong>Welcome to Jasper’s Universe.</strong> Click any prompt above or type a question — I can explain my coursework and projects, or fly the 3D camera straight to the interactive demo.</p>
      </div>
    </div>
  `;
  document.body.append(modal);

  const input = modal.querySelector('#conciergeInput');
  const answer = modal.querySelector('#conciergeAnswer');
  const lightingBtn = dock.querySelector('#lightingMoodBtn');
  const progressText = dock.querySelector('#orbitProgressText');
  const starButtons = [...dock.querySelectorAll('.pg-star')];

  const kb = [
    {
      match: /study|sfu|education|ai|course|math|stat|university|school/i,
      reply: 'I am a Year 2 Artificial Intelligence undergraduate at Saint Francis University (Hong Kong). My core foundation connects Mathematics, Algorithms, Programming (Python/C#), Statistics, and Web Development.',
      actionLabel: 'Open Education 3D Core',
      run: () => { modal.close(); onOpenChapter(2, 0); }
    },
    {
      match: /stat|simulation|bar|data|mean|std/i,
      reply: 'In Education Part 3, you can run a live n=100 Statistics Simulation that dynamically animates the 3D bars and computes live Mean (μ) and Standard Deviation (σ).',
      actionLabel: 'Launch 3D Statistics Sandbox',
      run: () => { modal.close(); onOpenChapter(2, 2); }
    },
    {
      match: /game|unity|forest|room|project|play|wasd/i,
      reply: 'I built two Unity projects: Forest Partners (a cooperative 3D puzzle platformer with pressure-plate gates playable with WASD right here!) and Hidden Rooms (an atmospheric 3D clue-inspection world).',
      actionLabel: 'Play Forest Partners Gate',
      run: () => { modal.close(); onOpenChapter(4, 3); }
    },
    {
      match: /work|qa|experience|placement|bug|volunteer|community/i,
      reply: 'My experience spans a technology placement (routine website checks, semantic HTML/CSS QA, small code edits) and summer community volunteering helping older adults with digital tasks.',
      actionLabel: 'Play 3D Website QA Bug-Hunt',
      run: () => { modal.close(); onOpenChapter(1, 3); }
    },
    {
      match: /skill|code|python|c#|web|html|css|js|tech|stack|how did you build/i,
      reply: 'This portfolio is handcrafted with semantic HTML5, responsive CSS, vanilla JavaScript, Three.js WebGL + custom GLSL shaders, Web Audio synthesis, and custom Blender 5.3 GLB models — zero external framework bloat.',
      actionLabel: 'Inspect Special Skills Hub',
      run: () => { modal.close(); onOpenChapter(3, 0); }
    },
    {
      match: /award|achieve|honour|honor|trophy|bank|bmo|physics/i,
      reply: 'My milestones include school-level recognition in Mathematics and Physics, completing two playable Unity worlds, and student business case activities inspired by Bank of America and BMO.',
      actionLabel: 'View Achievements Showcase',
      run: () => { modal.close(); onOpenChapter(5, 0); }
    },
    {
      match: /star|map|planet|route|shuttle|fly|sitemap/i,
      reply: 'The 3D Star Map connects all 6 chapters across a planetary trajectory with GLSL atmospheric rims, orbiting moons, and a dynamic chase-cam shuttle.',
      actionLabel: 'Launch 3D Star Map',
      run: () => { modal.close(); onOpenStarMap(); }
    },
    {
      match: /who|jasper|hong kong|about|personal|contact|hello|hi/i,
      reply: 'Hi! I’m Jasper, an AI student in Hong Kong who loves turning ideas into clear, interactive 3D web experiences and playable systems.',
      actionLabel: 'Explore Personal Information',
      run: () => { modal.close(); onOpenChapter(0, 0); }
    }
  ];

  function respond(raw) {
    const q = (raw || '').trim();
    if (!q) return;
    const hit = kb.find(item => item.match.test(q)) || kb[kb.length - 1];
    answer.innerHTML = `<p>${hit.reply}</p><button type="button" class="concierge-go">${hit.actionLabel} →</button>`;
    answer.querySelector('.concierge-go').onclick = hit.run;
    window._sfx?.click();
  }

  function openModal() {
    if (modal.open) return;
    modal.showModal();
    window._sfx?.hover(0);
    setTimeout(() => input.focus(), 40);
  }

  dock.querySelector('#askJasperBtn').onclick = openModal;
  modal.querySelector('#closeConcierge').onclick = () => modal.close();
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal.querySelector('#conciergeSend').onclick = () => respond(input.value);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); respond(input.value); } });
  modal.querySelectorAll('[data-q]').forEach(btn => {
    btn.onclick = () => { input.value = btn.dataset.q; respond(btn.dataset.q); };
  });

  starButtons.forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.idx);
      onJumpChapter(idx);
    };
  });

  lightingBtn.onclick = () => {
    const moodName = onCycleLighting();
    lightingBtn.querySelector('span').textContent = `Light: ${moodName}`;
    window._sfx?.hover(2);
  };

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.open) modal.close(); else openModal();
    }
  });

  function syncVisitedUI(currentIdx) {
    persistVisited();
    starButtons.forEach((b, i) => {
      b.classList.toggle('is-visited', visited.has(i));
      b.classList.toggle('is-current', i === currentIdx);
    });
    shipStops.forEach((b, i) => {
      b.classList.toggle('is-visited', visited.has(i));
      b.classList.toggle('is-current', i === currentIdx);
    });
    const expEl = shipBar.querySelector('#shipExploredCount');
    if (expEl) expEl.textContent = visited.size === sections.length ? '6 / 6 ALL EXPLORED ★' : `${visited.size} / ${sections.length} EXPLORED`;
    let lastShipIdx = 0;
    if (shipPilot) {
      const pct = (currentIdx / Math.max(1, sections.length - 1)) * 100;
      const goingLeft = currentIdx < Number(shipPilot.dataset.lastIdx || 0);
      shipPilot.dataset.lastIdx = String(currentIdx);
      shipPilot.classList.toggle('is-flying-left', goingLeft);
      shipPilot.classList.remove('is-boosting');
      void shipPilot.offsetWidth;
      shipPilot.classList.add('is-boosting');
      shipPilot.style.left = `calc(${pct}%)`;
    }
    // Sync Top Navigation Bar (#spatialCompass) visited badges
    document.querySelectorAll('#spatialCompass button[data-chapter]').forEach(btn => {
      const i = Number(btn.dataset.chapter);
      btn.classList.toggle('is-visited', visited.has(i));
    });
    // Sync Top-Right Astrolabe Menu (#menu) visited / unvisited badges
    document.querySelectorAll('#menu a.orbit-destination').forEach(link => {
      const href = link.getAttribute('href') || '';
      const secIdx = sections.findIndex(s => href.endsWith(s.id + '.html'));
      if (secIdx < 0) return;
      let badge = link.querySelector('.visit-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'visit-badge';
        link.append(badge);
      }
      const isV = visited.has(secIdx);
      badge.textContent = isV ? '✓ VISITED' : '○ UNEXPLORED';
      badge.classList.toggle('is-done', isV);
    });
    progressText.textContent = visited.size === sections.length ? '6/6 ★' : `${visited.size}/${sections.length}`;
    dock.classList.toggle('all-mastered', visited.size === sections.length);
  }
  setTimeout(() => syncVisitedUI(0), 250);

  return {
    markVisited(idx) {
      if (idx < 0 || idx >= sections.length) return;
      visited.add(idx);
      syncVisitedUI(idx);
    }
  };
}
