/* Shared shell for every look: top bar, nickname, and the side-rail sheets
   (Settings, Help, Leaderboard). */
(() => {
  const C = ML.content, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  // Top row of a screen. Leaves room on the right for the side rail.
  ML.topbar = (left = '') => `<div class="topbar">${left}</div>`;
  ML.hello = () => ML.st.nick ? `Playing as <b>${ML.esc(ML.st.nick)}</b>.` : '';

  /* ---------- nickname ---------- */
  const SUGGEST = [['Swift', 'Quiet', 'Bright', 'Steady', 'Clever', 'Lucky', 'Bold', 'Sharp'], ['Pixel', 'Photon', 'Lung', 'Scanner', 'Fellow', 'Reader', 'Beam', 'Voxel']];
  const nickForm = (act, label) => `<form data-form="${act}" class="nick" autocomplete="off">
    <label for="nick-in" class="eb">Nickname (up to 16 characters)</label>
    <input id="nick-in" name="nick" maxlength="16" value="${ML.esc(ML.st.nick)}" placeholder="e.g. Swift Photon" enterkeyhint="done" autocapitalize="words" spellcheck="false">
    <button type="button" class="link" data-act="nickSuggest">Suggest one</button>
    <button class="btn" type="submit">${label}</button></form>`;
  const cleanNick = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  /* Player screens (after the job pick; also "Change your look" in Settings). Page 1, look (step 2 of 3): your head
     is pinned at the top and only the options below it scroll. Page 2, name (step 3 of 3): the nickname. The look is
     saved in ML.st.look and drawn in the chat, the comics and the map token. First run = the opening chat has not played yet. */
  const SKIN = ['#f3d2b3', '#e2b08a', '#c68a64', '#a86f4c', '#8a5a3c', '#5e3b26'];
  const HAIR = ['#1e1a18', '#3b2a20', '#6b4a2e', '#a0703c', '#d6b16a', '#8b8b8b', '#b4452f'];
  const TOP = ['#f5f5f5', '#2f6fb0', '#3a7d5c', '#b0473c', '#7a5cc8', '#e3a23a', '#2f4a6b'];
  const STY = [['short', 'Short'], ['crop', 'Crop'], ['curly', 'Curly'], ['bald', 'Shaved'], ['long', 'Long'], ['bun', 'Bun'], ['ponytail', 'Ponytail'], ['bob', 'Bob']];
  const FACE = [['', 'None'], ['stubble', 'Stubble'], ['mustache', 'Mustache'], ['beard', 'Beard']];
  // Randomize: alternates a masculine and a feminine head (shuffled pair) so random heads split evenly.
  let bag = [];
  const roll = () => {
    if (!bag.length) bag = Math.random() < .5 ? ['m', 'f'] : ['f', 'm'];
    const m = bag.shift() === 'm', one = a => ML.pickN(a, 1)[0];
    return {skin: one(SKIN), hair: one(m ? HAIR.slice(0, 6) : HAIR), style: one(m ? ['short', 'crop', 'curly', 'bald'] : ['long', 'bun', 'ponytail', 'bob', 'curly']),
      face: m ? one(['', '', 'stubble', 'mustache', 'beard']) : '', glasses: Math.random() < .25, top: one(TOP)};
  };
  ML.you = () => ML.st.look || (C.story[ML.st.job] || {}).you || draft.look;
  const draft = {look: null, nick: null, page: 'look'};
  const first = () => !(ML.st.seen || []).includes('open');
  const steps = k => `<div class="steps">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>`;
  ML.screens.nick = () => {
    if (!ML.st.job) { ML.st.screen = 'home'; return ML.screens.home(); }
    const L = draft.look = draft.look || ML.st.look || roll(), nick = draft.nick != null ? draft.nick : ML.st.nick, f = first();
    if (draft.page === 'name') return `<div class="pl-wrap">${ML.topbar(`<button class="link" data-act="lookPage" data-arg="look">Back</button>${f ? '<span class="eb">Step 3 of 3</span>' : ''}`)}
      <form data-form="nickSave" class="pad pl" autocomplete="off">${f ? steps(3) : ''}
      <div class="pl-stage">${ML.face(L, 'h', 124)}
        <b class="pl-name" id="pl-name">${ML.esc(nick) || 'Your nickname'}</b>
        <small class="pl-job">${ML.esc(ML.job().role)}</small></div>
      <div class="pl-nick">
        <label for="nick-in" class="eb">Nickname <span>(on the leaderboard; no real names)</span></label>
        <div class="pl-in"><input id="nick-in" name="nick" maxlength="16" value="${ML.esc(nick)}" placeholder="e.g. Swift Photon" enterkeyhint="done" autocapitalize="words" spellcheck="false">
        <button type="button" class="link" data-act="nickSuggest">Suggest</button></div>
      </div>
      <div class="pl-go"><button class="btn" type="submit">${f ? 'Start' : 'Save'}</button></div></form></div>`;
    const sw = (k, arr) => `<div class="sws">${arr.map(c => `<button type="button" class="sw-c ${L[k] === c ? 'on' : ''}" style="background:${c}" data-act="lookSet" data-arg="${k}:${c}" aria-label="${k} color" aria-pressed="${L[k] === c}"></button>`).join('')}</div>`;
    return `<div class="pl-wrap look">${ML.topbar(`<button class="link" data-act="${f ? 'lookBack' : 'lookDone'}">Back</button>${f ? '<span class="eb">Step 2 of 3</span>' : ''}`)}
      <div class="pl-stage">${f ? steps(2) : ''}
        <div class="pl-me">${ML.face(L, 'h', 124, draft.pop ? 'hd-new' : '')}</div>
        <small class="pl-job">${ML.esc(ML.job().role)}</small>
        <button type="button" class="pl-rnd" data-act="lookRoll">${svg('<path d="M3 7h12l-3-3M21 17H9l3 3"/><path d="M15 7a6 6 0 0 1 6 6M9 17a6 6 0 0 1-6-6"/>')}Randomize look</button>
      </div>
      <div class="pl-opts pl" id="pl-opts">
      <div class="swl"><b>Skin</b>${sw('skin', SKIN)}</div>
      <div class="swl"><b>Hair</b><div class="sws">${STY.map(([v, n]) => `<button type="button" class="chip ${L.style === v ? 'on' : ''}" data-act="lookSet" data-arg="style:${v}" aria-label="${n}" aria-pressed="${L.style === v}">${ML.face(Object.assign({}, L, {style: v, face: '', glasses: false}), 'n', 44)}</button>`).join('')}</div></div>
      <div class="swl"><b>Hair color</b>${sw('hair', HAIR)}</div>
      <div class="swl"><b>Face</b><div class="sws">${FACE.map(([v, n]) => `<button type="button" class="chip txt ${(L.face || '') === v ? 'on' : ''}" data-act="lookSet" data-arg="face:${v}">${n}</button>`).join('')}<button type="button" class="chip txt ${L.glasses ? 'on' : ''}" data-act="lookSet" data-arg="glasses:">Glasses</button></div></div>
      <div class="swl"><b>Top</b>${sw('top', TOP)}</div></div>
      <div class="pl-go">${ML.btn('Next: your nickname', 'lookPage', 'name')}</div></div>`;
  };
  // Redraw the look page in place (keeps the options scroll spot).
  const redraw = pop => { const o = ML.$('pl-opts'), y = o ? o.scrollTop : 0; draft.pop = pop; ML.render(); const n = ML.$('pl-opts'); if (n) n.scrollTop = y; draft.pop = false; };
  const nameTag = () => { const i = ML.$('nick-in'), t = ML.$('pl-name'); if (i && t) t.textContent = cleanNick(i.value) || 'Your nickname'; };
  document.addEventListener('input', e => { if (e.target.id === 'nick-in') nameTag(); });
  // Enter on the name page only closes the keyboard; Start is the button.
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'nick-in' && e.target.closest('.pl')) { e.preventDefault(); e.target.blur(); } });
  const keepNick = () => { const i = ML.$('nick-in'); if (i) draft.nick = i.value; };
  const reset = () => { draft.look = draft.nick = null; draft.page = 'look'; };
  ML.act.lookSet = arg => { const [k, v] = arg.split(':'); if (k === 'glasses') draft.look.glasses = !draft.look.glasses; else draft.look[k] = v; redraw(true); };
  ML.act.lookRoll = () => { draft.look = roll(); redraw(true); };
  ML.act.lookPage = pg => { keepNick(); draft.page = pg; ML.render(); ML.$('scr').scrollTop = 0; };
  ML.act.lookDone = () => { reset(); ML.go('map'); };
  // First run: Back returns to the job pick (the run has not started yet).
  ML.act.lookBack = () => { keepNick(); ML.go('home'); };
  ML.act.lookEdit = () => { ML.closeSheet(); reset(); ML.go('nick'); };
  ML.act.nickSuggest = () => { ML.$('nick-in').value = ML.pickN(SUGGEST[0], 1)[0] + ' ' + ML.pickN(SUGGEST[1], 1)[0]; nameTag(); };
  const setNick = f => {
    const v = cleanNick(f.nick.value);
    if (!v) { ML.toast('Type a nickname first'); f.nick.focus(); return false; }
    ML.st.nick = v; ML.save(); f.nick.blur(); return true;
  };
  ML.act.nickSave = f => { if (!setNick(f)) return; ML.st.look = draft.look; reset(); ML.save(); ML.go('map'); };
  ML.act.nickEdit = f => { if (setNick(f)) { ML.toast('Nickname saved'); ML.render(); ML.act.settings(); } };

  /* ---------- settings ---------- */
  ML.calm = () => ML.st.prefs.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = (k, label) => `<button class="sw" role="switch" aria-checked="${!!ML.st.prefs[k]}" data-act="pref" data-arg="${k}"><span>${label}</span><i></i></button>`;
  ML.act.settings = () => ML.sheet(`<h2>Settings</h2>
    <p class="small">Theme</p>${ML.lookPicker('setLook')}
    <div class="panel">${toggle('sound', 'Sound')}${toggle('vib', 'Vibration')}${toggle('motion', 'Reduce motion')}${toggle('big', 'Larger text')}</div>
    ${ML.btn('Change your look', 'lookEdit', '', 'alt')}${nickForm('nickEdit', 'Save nickname')}
    ${ML.st.job ? ML.btn('Switch job', 'switchAsk', '', 'alt') : ''}${ML.btn('Reset progress', 'resetAsk', '', 'ghost')}${ML.btn('Close', 'close', '', 'alt')}`);
  ML.act.setLook = k => { ML.st.prefs.theme = k; ML.save(); ML.render(); ML.act.settings(); };
  ML.act.pref = k => { ML.st.prefs[k] = !ML.st.prefs[k]; ML.save(); ML.applyPrefs(); ML.act.settings(); };
  ML.act.resetAsk = () => ML.sheet(`<div class="eb">Reset</div><h2>Start over?</h2><p>This clears your map, build and Compute. Your nickname and settings stay.</p>
    <div class="two">${ML.btn('Yes, reset', 'resetYes')}${ML.btn('Cancel', 'settings', '', 'alt')}</div>`);
  // Switch job: the run starts over as the new job (new theme, story and target).
  ML.act.switchAsk = () => ML.sheet(`<div class="eb">Switch job</div><h2>Play a different job?</h2>
    <p>Now playing: <b>${ML.esc(ML.job().role)}</b>. Switching starts a fresh run as the new job. Your nickname and settings stay.</p>
    ${Object.entries(C.jobs).filter(([k]) => k !== ML.st.job).map(([k, j]) => ML.btn(`${ML.esc(j.role)}<small class="sub-l">${ML.esc(j.goal)}</small>`, 'switchJob', k, 'alt')).join('')}
    ${ML.btn('Cancel', 'settings', '', 'ghost')}`);
  ML.act.switchJob = k => { ML.act.pickJob(k, true); ML.toast('Now playing: ' + C.jobs[k].role); };
  ML.act.resetYes = () => { ML.reset(); ML.go('home'); ML.toast('Progress reset'); };

  /* ---------- help ---------- */
  const GLOSSARY = [
    ['Pneumothorax', 'A collapsed lung: air between the lung and the chest wall.'],
    ['Model', 'A program that learns a pattern from labeled examples.'],
    ['Training', 'Showing the model many labeled examples so it improves.'],
    ['Threshold', 'The score above which the model says "yes". Lower catches more, with more false alarms.'],
    ['Sensitivity', 'Share of real cases the model catches.'],
    ['Precision', 'Share of flagged cases that are real.'],
    ['Calibration', 'Whether a score of 0.8 means about 8 in 10 are positive.'],
    ['Shortcut learning', 'Learning a clue that rides along with the answer (like a chest tube) instead of the disease.'],
    ['Agent', 'A program that acts on its own, using the model as a tool.'],
    ['Guardrail', 'A rule that limits what the agent may do.'],
    ['Compute', 'Computer time, the game money. It never changes the real model results.']
  ];
  // Short: the tour, then two folded sections.
  ML.act.help = () => ML.sheet(`<h2>Help</h2>
    <p class="small">Tap a ringed room on the map to move. Build steps shape your model; the model shapes your score.</p>
    ${ML.btn('Replay the map tour', 'tutReplay', '', 'alt')}
    <details class="acc"><summary>Scoring</summary><p class="small">Six standards, 0 to 100 each. Your total is their average.</p>
      <div class="panel">${ML.standards.map(s => `<div class="li"><b>${s[1]}</b><small>${s[2]}</small></div>`).join('')}</div></details>
    <details class="acc"><summary>Words used in the game</summary><dl class="gl">${GLOSSARY.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></details>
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
