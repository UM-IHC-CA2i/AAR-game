/* Host panel: a pull-out tab on the left edge for the session host. Shown only with ?host=1 (or ?dev=1).
   Resets, job switch, world jump, Compute, story replays, leaderboard clear. Works at phone width too. */
(() => {
  const C = ML.content, on = /[?&](host|dev)=1/.test(location.search);
  let open = false;
  const b = (label, act, arg = '', cls = '') => `<button class="${cls}" data-act="${act}" data-arg="${arg}">${label}</button>`;
  // First map row of each world, for the jump buttons.
  const worldRow = r => ML.map.rows.findIndex(x => x.region === r);

  ML.host = () => {
    const el = ML.$('host');
    if (!on) { el.hidden = true; return; }
    const st = ML.st, job = st.job && C.jobs[st.job];
    const scenes = ['open', 'act0', 'act1', 'act2', 'act3'], sc = job ? Object.assign({}, C.storyShared, C.story[st.job]) : {};
    el.hidden = false; el.classList.toggle('open', open);
    el.innerHTML = `<button class="host-tab" data-act="hostToggle" aria-expanded="${open}" aria-label="Host panel">Host</button>
      <div class="host-body" ${open ? '' : 'inert'}>
        <div class="host-h"><b>Host</b><small>${ML.esc(st.nick || 'no nickname')} &middot; ${job ? ML.esc(job.role) : 'no job'} &middot; ${st.c} Compute</small></div>
        <h4>Reset</h4>
        <div class="host-g">${b('Restart run', 'hostRestart', '', 'warn')}${b('Back to job pick', 'hostHome')}${b('New player (wipe all)', 'hostWipe', '', 'bad')}</div>
        <h4>Job</h4>
        <div class="host-g two">${Object.entries(C.jobs).map(([k, j]) => b(ML.esc(j.role.split(' ').pop()), 'hostJob', k, k === st.job ? 'on' : '')).join('')}</div>
        <h4>Jump to world</h4>
        <div class="host-g four">${C.regions.map((g, r) => b(String(r + 1), 'hostWorld', r)).join('')}${b('End', 'hostWorld', 'end')}</div>
        <h4>Story chat</h4>
        <div class="host-g four">${scenes.map(k => b(k === 'open' ? 'Intro' : 'Act ' + (+k.slice(3) + 1), 'hostScene', k, sc[k] ? '' : 'off')).join('')}${b('Ending', 'hostScene', 'ending', job ? '' : 'off')}</div>
        <h4>Intro</h4>
        <div class="host-g four">${b('Walk', 'hostIntro', 'walk', job ? '' : 'off')}${b('Window', 'hostIntro', 'desk', job ? '' : 'off')}${b('Tour', 'hostIntro', 'tour', job ? '' : 'off')}</div>
        <h4>Other</h4>
        <div class="host-g">${b('+50 Compute', 'hostCompute')}${b('Clear leaderboard (this device)', 'hostBoard', '', 'bad')}</div>
      </div>`;
  };
  const done = msg => { ML.closeSheet(); ML.render(); if (msg) ML.toast(msg); };
  ML.act.hostToggle = () => { open = !open; ML.host(); };
  ML.act.hostRestart = () => { if (!ML.st.job) return ML.toast('Pick a job first'); ML.reset(true); done('Run restarted'); };
  ML.act.hostHome = () => { ML.reset(); ML.st.screen = 'home'; ML.save(); done('Back to job pick'); };
  ML.act.hostWipe = () => {
    if (!confirm('Wipe everything on this device (nickname, tour, progress)?')) return;
    ML.story.stop(); ML.intro.stop(); ML.st = ML.fresh(); ML.st.c = ML.econ().start; ML.save(); ML.applyPrefs(); done('Wiped');
  };
  ML.act.hostJob = k => { ML.closeSheet(); ML.act.pickJob(k, true); ML.toast('Job: ' + C.jobs[k].role); };
  // Jump marks earlier acts as seen so only the new world's chat plays.
  ML.act.hostWorld = r => {
    if (!ML.st.job) ML.st.job = Object.keys(C.jobs)[0];
    const k = r === 'end' ? ML.map.rows.length - 1 : worldRow(+r), upto = r === 'end' ? 4 : +r;
    ML.st.seen = ['open'].concat([0, 1, 2, 3].filter(i => i < upto).map(i => 'act' + i));
    ML.closeSheet(); ML.story.stop(); ML.devJump(k);
  };
  ML.act.hostScene = k => {
    if (!ML.st.job) return ML.toast('Pick a job first');
    ML.closeSheet(); open = false; ML.host();
    ML.story.play(k === 'ending' ? ML.story.ending() : k, () => ML.render());
  };
  // Intro pieces: comic walk (then the first project window), the window for the current world, the map tour.
  ML.act.hostIntro = k => {
    if (!ML.st.job) return ML.toast('Pick a job first');
    ML.closeSheet(); open = false; ML.host(); ML.story.stop(); ML.intro.stop();
    if (k === 'tour') return ML.act.tutReplay();
    if (k === 'walk') return ML.intro.walk(() => ML.intro.desk(0, () => ML.render()));
    ML.intro.desk(ML.map.done() ? 4 : ML.map.region(), () => ML.render());
  };
  ML.act.hostCompute = () => { ML.addCompute(50); done('+50 Compute'); };
  ML.act.hostBoard = () => {
    if (!confirm('Clear the local leaderboard on this device?')) return;
    try { localStorage.removeItem('modelLab.lb.' + C.config.leaderboard.event); localStorage.removeItem('modelLab.lbQueue'); } catch (e) {}
    ML.st.sent = false; ML.save(); done('Leaderboard cleared');
  };
})();
