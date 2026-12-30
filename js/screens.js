/* Screens. Each returns HTML; ML.render() puts it in the phone. */
(() => {
  const C = ML.content, cfg = () => C.config;

  /* ---------- home: swipe to pick a job ---------- */
  ML.screens.home = () => {
    const cards = Object.entries(C.jobs).map(([k, j]) => `<article class="card">
      <div class="eb">${ML.esc(j.where)}</div><h2>${ML.esc(j.role)}</h2>${ML.ph(j.role + ' scene')}
      <div class="kv"><b>You build</b>A model that spots a collapsed lung (pneumothorax) on chest X-rays.</div>
      <div class="kv"><b>Then it powers</b>A ${j.agent}. ${ML.esc(j.agentLong)}</div>
      <div class="kv"><b>Your target</b>${ML.esc(j.goal)}</div>
      ${ML.btn('Play as ' + ML.esc(j.role), 'pickJob', k, 'push')}</article>`).join('');
    return `${ML.topbar(`<div class="eb">${cfg().eyebrow}</div>`)}<div class="pad tight"><h1>${cfg().title}</h1><p>${cfg().pitch}</p>${ML.route()}
      <p class="small">${ML.hello()} Swipe to pick a job. Everyone crosses the same four regions and is scored the same way.</p></div>
      <div class="car" id="car">${cards}</div>
      <div class="dots" id="dots">${Object.keys(C.jobs).map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <div class="pad"><div class="eb">How you are scored</div><div class="std">${ML.standards.map(s => `<div><b>${s[1]}</b><small>${s[2]}</small></div>`).join('')}</div></div>`;
  };
  // After the pick: the player screen on a fresh run (Switch job keeps the look and goes straight to the map).
  // direct must be exactly true: taps pass the button element as the second argument.
  ML.act.pickJob = (k, direct) => { ML.reset(); ML.st.job = k; ML.go(direct === true && ML.st.nick ? 'map' : 'nick'); };

  /* ---------- map ---------- */
  ML.screens.map = () => {
    const ids = Object.keys(C.stops), built = ids.filter(id => ML.st.path.includes(id)).length;
    const m = ML.map.draw();
    ML.scrollY = Math.max(0, m.y - 240);
    return `<header class="mh">${ML.topbar(`<b class="t">${ML.esc(ML.job().role)}</b>`)}<div class="row">${ML.battery()}<span class="goal">Stop ${Math.min(ids.length, built + 1)} of ${ids.length}</span></div>
      ${ML.route(ML.map.region(), ML.map.done())}${ML.strip()}
      <div class="goal">Target: <b>${ML.esc(ML.job().goal)}</b></div></header>
      <div class="pad legend">${ML.map.ROOMS.map(k => `<span>${ML.icon(k)}${ML.map.KIND[k]}</span>`).join('')}</div>${m.html}`;
  };

  /* ---------- score ---------- */
  ML.screens.score = () => {
    const s = ML.score(), picks = Object.keys(C.stops).filter(id => ML.st.picks[id] != null);
    return `<header class="mh">${ML.topbar(`<b class="t">${ML.esc(ML.st.nick)}</b>`)}${ML.route(3, true)}</header>
      <div class="pad"><div class="eb">Your result &middot; ${ML.esc(ML.job().role)}</div><h1 class="big">${s.total}</h1>
      <div id="lb-status" class="note">${ML.st.sent ? `Score saved as <b>${ML.esc(ML.st.nick)}</b>.` : 'Sending your score to the leaderboard...'}</div>
      <p class="small">Every job is scored on the same standards. Your job only sets the target for "Job target" (${ML.esc(ML.job().goal.toLowerCase())}).</p>
      <div class="panel">${ML.standards.map(([k, n]) => `<div class="meter"><b>${n}</b><span>${s.parts[k]}</span><div class="bar"><i style="width:${s.parts[k]}%"></i></div></div>`).join('')}</div>
      <div class="panel"><div class="eb">Your build</div>${picks.map(id => `<div class="li"><b>${ML.esc(C.stops[id].name)}</b><small>${ML.esc(C.stops[id].opts[ML.st.picks[id]][0])}</small></div>`).join('') || '<small>Nothing built yet.</small>'}</div>
      ${ML.btn('See the leaderboard', 'board')}${ML.btn('Play again', 'playAgain', '', 'alt')}</div>`;
  };
  // Review aid: play a task or loot room from the catalog without moving on the map.
  const trial = (r = 0) => ({id: 'trial', region: r, row: -1});
  ML.act.devPlay = id => {
    const t = C.tasks.find(x => x.id === id), runner = ML.tasks[t.id] || ML.tasks[t.play] || ML.tasks.placeholder;
    const ctx = {task: t, region: t.region, play: () => runner.run(ctx), done: g => { ML.closeSheet(); ML.toast('Trial: ' + ML.signed(g) + ' Compute (not saved)'); }, skip: () => ML.closeSheet()};
    ML.kit.intro(ctx);
  };
  ML.act.devRoom = k => { ML.map.nodes.trial = trial(); ML.rooms[k](ML.map.nodes.trial); };
  ML.act.playAgain = () => { ML.reset(); ML.go('home'); };

  /* ---------- catalog (review aid: every room by region) ---------- */
  ML.screens.catalog = () => `<div class="pad"><div class="eb">Room catalog</div><h2>Rooms by region</h2>
    <p class="small">Mini-games are win or lose. Speed rounds pay per card. Tap Play to try one (nothing is saved).</p>` +
    `<div class="panel">${['chest', 'mystery', 'shop'].map(k => `<div class="li"><b>${ML.map.KIND[k]}</b><button class="link" data-act="devRoom" data-arg="${k}">Open</button></div>`).join('')}</div>` +
    C.regions.map((g, r) => `<div class="panel z${r + 1} side"><div class="eb">${r + 1}. ${g.name}</div>` +
      C.tasks.filter(t => t.region === r).map(t => `<div class="li"><b>${ML.esc(t.name)}</b><small>${t.type === 'quick' ? 'speed round' : 'mini-game'}, ${t.play}, ${t.secs} s</small><button class="link" data-act="devPlay" data-arg="${t.id}">Play</button></div><div class="sub">${ML.esc(t.blurb)}</div>`).join('') +
      C.hazards[r].map(h => `<div class="li"><b>Hazard: ${ML.esc(h.title)}</b><small>built</small></div>`).join('') +
      C.events[r].map(h => `<div class="li"><b>Event: ${ML.esc(h.title)}</b><small>built</small></div>`).join('') + '</div>').join('') +
    `<div class="panel"><div class="eb">Recharge questions</div><small>${C.questions.length} questions in content/questions.js</small></div></div>`;

  /* carousel dots */
  document.addEventListener('scroll', e => {
    if (e.target.id !== 'car') return;
    const c = e.target, i = Math.round(c.scrollLeft / (c.firstElementChild.offsetWidth + 12));
    [...ML.$('dots').children].forEach((d, j) => d.classList.toggle('on', i === j));
  }, true);
})();
