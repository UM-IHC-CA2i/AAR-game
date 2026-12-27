/* Shared shell for every look: top bar, tutorial, nickname, and the side-rail sheets
   (Settings, Help, Leaderboard). */
(() => {
  const C = ML.content, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  // Top row of a screen. Leaves room on the right for the side rail.
  ML.topbar = (left = '') => `<div class="topbar">${left}</div>`;
  ML.hello = () => ML.st.nick ? `Playing as <b>${ML.esc(ML.st.nick)}</b>.` : '';

  /* ---------- tutorial (first run, replay from Help) ---------- */
  const SLIDES = [
    ['Your mission', 'Build a model that spots a collapsed lung (pneumothorax) on chest X-rays. A model is a computer program that learns a pattern from many examples instead of following rules someone typed in.',
      '<path d="M8 4c-3 2-4 7-4 11 0 3 2 5 4 5s3-2 3-5V5M16 4c3 2 4 7 4 11 0 3-2 5-4 5s-3-2-3-5V5"/><path d="M12 2v6" /><path d="M16.5 9c1.5 1 2 3 2 5" stroke-dasharray="2 2"/>'],
    ['Pick a path', 'The map has four regions: Data, Build, Post-processing and Application. Tap a glowing room to enter it. Rooms are mini-games (swipe, tap, hold, drag), speed rounds, events, hazards, chests, mystery doors and a vendor. Numbered build stops are where you make your model.',
      '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><circle cx="12" cy="5" r="2.5"/><path d="M7.5 16l3.5-9M16.5 16l-3.5-9"/>'],
    ['Compute is energy', 'Compute is computer time, the energy you need to build. Earn it in rooms, spend it at build stops. It changes what you can afford, never how well your model really works.',
      '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10v4M11 10v4M15 10v4"/>'],
    ['Live leaderboard', 'At the end you get a score on the same standards for every job. It goes to the live leaderboard for the room under your nickname.',
      '<path d="M4 20h16M7 20v-6h4v6M11 20V8h4v12M15 20v-9h4v9"/>']
  ];
  ML.tutSlides = SLIDES; // a look's layout can draw its own tutorial from these
  let tutBack = null, tutI = 0;
  ML.screens.tut = () => {
    tutI = 0;
    return `<div class="tut"><div class="topbar"><span class="eb">How to play</span><button class="link" data-act="tutDone">Skip</button></div>
      <div class="slides" id="slides">${SLIDES.map(([h, p, d], i) => `<section class="slide"><div class="art">${svg(d)}</div>
        <div class="eb">${i + 1} of ${SLIDES.length}</div><h1>${h}</h1><p>${p}</p></section>`).join('')}</div>
      <div class="pad"><div class="dots" id="tdots">${SLIDES.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      ${ML.btn('Next', 'tutNext', '', '', 'id="tut-next"')}</div></div>`;
  };
  const tutShow = i => {
    tutI = i;
    const s = ML.$('slides'); if (!s) return;
    [...ML.$('tdots').children].forEach((d, j) => d.classList.toggle('on', i === j));
    ML.$('tut-next').textContent = i === SLIDES.length - 1 ? "Let's go" : 'Next';
  };
  ML.act.tutNext = () => {
    if (tutI >= SLIDES.length - 1) return ML.act.tutDone();
    const s = ML.$('slides');
    s.scrollTo({left: (tutI + 1) * s.clientWidth, behavior: ML.calm() ? 'auto' : 'smooth'});
    tutShow(tutI + 1);
  };
  ML.act.tutDone = () => {
    ML.st.tut = true;
    const back = tutBack; tutBack = null;
    ML.go(back || (ML.st.nick ? 'home' : 'nick'));
  };
  ML.act.tutReplay = () => { tutBack = ML.st.screen; ML.closeSheet(); ML.st.screen = 'tut'; ML.render(); };
  document.addEventListener('scroll', e => {
    if (e.target.id !== 'slides') return;
    const i = Math.round(e.target.scrollLeft / e.target.clientWidth);
    if (i !== tutI) tutShow(i);
  }, true);

  /* ---------- nickname ---------- */
  const SUGGEST = [['Swift', 'Quiet', 'Bright', 'Steady', 'Clever', 'Lucky', 'Bold', 'Sharp'], ['Pixel', 'Photon', 'Lung', 'Scanner', 'Fellow', 'Reader', 'Beam', 'Voxel']];
  const nickForm = (act, label) => `<form data-form="${act}" class="nick" autocomplete="off">
    <label for="nick-in" class="eb">Nickname (up to 16 characters)</label>
    <input id="nick-in" name="nick" maxlength="16" value="${ML.esc(ML.st.nick)}" placeholder="e.g. Swift Photon" enterkeyhint="done" autocapitalize="words" spellcheck="false">
    <button type="button" class="link" data-act="nickSuggest">Suggest one</button>
    <button class="btn" type="submit">${label}</button></form>`;
  const cleanNick = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  ML.screens.nick = () => `${ML.topbar('<span class="eb">Almost ready</span>')}<div class="pad">
    <h1>Pick a nickname</h1><p>It shows on the live leaderboard. Keep it friendly; no real names needed.</p>${nickForm('nickSave', 'Continue')}</div>`;
  ML.act.nickSuggest = () => { ML.$('nick-in').value = ML.pickN(SUGGEST[0], 1)[0] + ' ' + ML.pickN(SUGGEST[1], 1)[0]; };
  const setNick = f => {
    const v = cleanNick(f.nick.value);
    if (!v) { ML.toast('Type a nickname first'); return false; }
    ML.st.nick = v; ML.save(); f.nick.blur(); return true;
  };
  ML.act.nickSave = f => { if (setNick(f)) ML.go('home'); };
  ML.act.nickEdit = f => { if (setNick(f)) { ML.toast('Nickname saved'); ML.render(); ML.act.settings(); } };

  /* ---------- settings ---------- */
  ML.calm = () => ML.st.prefs.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = (k, label) => `<button class="sw" role="switch" aria-checked="${!!ML.st.prefs[k]}" data-act="pref" data-arg="${k}"><span>${label}</span><i></i></button>`;
  ML.act.settings = () => ML.sheet(`<div class="eb">Settings</div><h2>Settings</h2>
    <div class="eb">Look</div><div class="seg">${C.config.looks.map(l => `<button data-act="setLook" data-arg="${l.id}" aria-pressed="${l.id === ML.look().id}">${l.name}</button>`).join('')}</div>
    <div class="panel">${toggle('sound', 'Sound')}${toggle('vib', 'Vibration')}${toggle('motion', 'Reduce motion')}${toggle('big', 'Larger text')}</div>
    ${nickForm('nickEdit', 'Save nickname')}
    ${ML.btn('Reset progress', 'resetAsk', '', 'ghost')}${ML.btn('Close', 'close', '', 'alt')}`);
  ML.act.pref = k => { ML.st.prefs[k] = !ML.st.prefs[k]; ML.save(); ML.applyPrefs(); ML.act.settings(); };
  ML.act.setLook = id => { ML.setLook(id); ML.render(); ML.act.settings(); };
  ML.act.resetAsk = () => ML.sheet(`<div class="eb">Reset</div><h2>Start over?</h2><p>This clears your map, build and Compute. Your nickname and settings stay.</p>
    <div class="two">${ML.btn('Yes, reset', 'resetYes')}${ML.btn('Cancel', 'settings', '', 'alt')}</div>`);
  ML.act.resetYes = () => { ML.reset(); ML.go('home'); ML.toast('Progress reset'); };

  /* ---------- help ---------- */
  const GLOSSARY = [
    ['Pneumothorax', 'A collapsed lung: air leaks into the space between the lung and the chest wall.'],
    ['Model', 'A computer program that learns a pattern from examples, here X-rays with and without a collapsed lung.'],
    ['Training', 'Showing the model many labeled examples so it adjusts itself to get them right.'],
    ['Threshold (cutoff)', 'The score above which the model says "yes". Lower catches more cases but raises more false alarms.'],
    ['Sensitivity', 'Of all the real cases, the share the model catches.'],
    ['Precision', 'Of the cases the model flags, the share that are real.'],
    ['Calibration', 'Whether a score of 0.8 really means about 8 in 10 such films are positive.'],
    ['Shortcut learning', 'When a model learns a clue that travels with the answer, like a chest tube, instead of the disease itself.'],
    ['Agent', 'A program that takes actions on its own, such as moving films on a worklist, using the model as a tool.'],
    ['Guardrail', 'A rule that limits what the agent may do, such as asking a person before acting.'],
    ['Compute', 'Computer time, used here as energy to build. It never changes the real model results.']
  ];
  ML.act.help = () => ML.sheet(`<div class="eb">Help</div><h2>How Model Lab works</h2>
    ${ML.btn('Replay the tutorial', 'tutReplay', '', 'alt')}
    <div class="eb sp">How scoring works</div><p class="small">Every job is scored on the same six standards, each 0 to 100. Your total is their average. Your job only sets the target for "Job target".</p>
    <div class="panel">${ML.standards.map(s => `<div class="li"><b>${s[1]}</b><small>${s[2]}</small></div>`).join('')}</div>
    <div class="eb sp">Words used in the game</div><dl class="gl">${GLOSSARY.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
    ${ML.btn('Close', 'close', '', 'alt')}`);

  /* ---------- leaderboard ---------- */
  ML.act.board = () => {
    ML.sheet(`<div class="eb">Leaderboard &middot; ${ML.esc(C.config.leaderboard.event)}</div><h2>Top 10</h2><div id="lb-body"><p class="small">Loading...</p></div>${ML.btn('Close', 'close', '', 'alt')}`);
    ML.lb.top(100).then(list => {
      const body = ML.$('lb-body'); if (!body) return;
      const me = ML.device(), mine = list.findIndex(e => e.id === me);
      const row = (e, i) => `<li class="${e.id === me ? 'me' : ''}"><span class="rk">${i + 1}</span><b>${ML.esc(e.nick)}</b><small>${ML.esc((C.jobs[e.job] || {}).role || '')}</small><span class="sc">${e.score}</span></li>`;
      body.innerHTML = (ML.lb.local() ? `<div class="note"><b>Local preview.</b> Scores saved on this device only. The live board turns on once a backend is set.</div>` : '') +
        (list.length ? `<ol class="lb">${list.slice(0, 10).map(row).join('')}</ol>` : '<p class="small">No scores yet. Finish a run to be first.</p>') +
        `<p class="small">${mine < 0 ? 'Your rank: not on the board yet.' : `Your rank: <b>${mine + 1}</b> of ${list.length}.`}</p>`;
    });
  };
})();
