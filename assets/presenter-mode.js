// 3D Keynote Presenter Mode (Press 'P' or click Presenter button)
// Enables effortless Space / Arrow / Presenter-Remote walkthrough with cinematic captions.

const SCRIPT_CUES = [
  'Welcome to IN ORBIT — Jasper’s interactive 3D e-portfolio.',
  '01 · Personal Information — Curious mind, AI Year 2 at Saint Francis University.',
  '02 · Work Experience — Technology placement and community digital support.',
  '03 · Education — Foundations in AI, Mathematics, Statistics, and Web Design.',
  '04 · Special Skills — Python, C#, Unity 3D, Web Interfaces, and Teamwork.',
  '05 · Personal Projects — Forest Partners 3D and Hidden Rooms.',
  '06 · Achievements — Academic reasoning, completed builds, and student case work.',
];

export function createPresenterMode({ onAdvance, onExit }) {
  const bar = document.createElement('div');
  bar.id = 'presenterBar';
  bar.hidden = true;
  bar.innerHTML = '<span class="p-badge">PRESENTER MODE · SPACE TO ADVANCE · ESC TO EXIT</span><p class="p-caption"></p>';
  document.body.append(bar);
  const cap = bar.querySelector('.p-caption');

  let active = false, step = 0;

  function setActive(val) {
    active = val;
    bar.hidden = !active;
    document.body.classList.toggle('presenter-mode', active);
    if (active) {
      step = 0;
      cap.textContent = SCRIPT_CUES[0];
    } else if (onExit) {
      onExit();
    }
  }

  window.addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      setActive(!active);
      return;
    }
    if (!active) return;
    if (e.key === 'Escape') { setActive(false); return; }
    if (e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      step = (step + 1) % SCRIPT_CUES.length;
      cap.textContent = SCRIPT_CUES[step];
      if (onAdvance) onAdvance(step);
    }
  });

  return {
    toggle: () => setActive(!active),
    setCaption: text => { cap.textContent = text; },
    isActive: () => active,
  };
}
