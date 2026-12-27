/* Look B, Arcade: cabinet marquee title, character-select job screen, tutorial built from
   real game pieces, and a level-select map with one band per world. */
(() => {
  const C = ML.content, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const JOB_ICON = {
    att: '<path d="M12 3a6 6 0 0 0 0 12 6 6 0 0 0 0-12zM12 15v6M8 21h8"/><path d="M12 6v3l2 1"/>',
    res: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
    edu: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
    mgr: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };
  const SHORT = {att: 'Attending', res: 'Fellow', edu: 'Educator', mgr: 'Manager'};
  const stripes = () => `<div class="ar-stripes" aria-hidden="true">${C.regions.map((_, r) => `<i class="z${r + 1}"></i>`).join('')}</div>`;

  /* Chest film sprite: two lung fields, a scan beam, and a flag box on the right apex.
     Drawn in the image's own left/right (patient right is on the viewer's left). */
  const film = (cls = '') => `<svg class="ar-film ${cls}" viewBox="0 0 160 150" aria-hidden="true">
    <rect class="frame" x="1" y="1" width="158" height="148" rx="10"/>
    <path class="rib" d="M30 52c25-10 75-10 100 0M26 72c28-10 80-10 108 0M26 92c28-10 80-10 108 0M30 112c25-9 75-9 100 0"/>
    <path class="lung" d="M74 28c-14 0-30 10-38 34-7 22-8 48-4 66 8 6 26 6 40 0 3-26 3-70 2-100z"/>
    <path class="lung" d="M86 28c14 0 30 10 38 34 7 22 8 48 4 66-8 6-26 6-40 0-3-26-3-70-2-100z"/>
    <path class="spine" d="M80 18v120"/>
    <path class="edge" d="M90 40c10 0 24 10 30 30"/>
    <rect class="beam" x="8" y="0" width="144" height="3" rx="1.5"/>
    <g class="flag"><rect x="90" y="30" width="40" height="36" rx="4"/><text x="110" y="25">0.91</text></g>
  </svg>`;

  /* ---------- title and character select ---------- */
  let started = false, sel = null;
  const home = () => {
    if (!started) return `${ML.topbar()}<div class="ar-title">
      <div class="ar-logo"><span>Model</span><span>Lab</span>${stripes()}</div>
      ${film('attract')}
      <p class="ar-pitch">${C.config.pitch}</p>
      <button class="btn ar-start" data-act="arStart">Start</button>
      <p class="ar-foot">${ML.st.nick ? `Player <b>${ML.esc(ML.st.nick)}</b> &middot; ` : ''}${C.regions.length} worlds &middot; ${Object.keys(C.stops).length} build stops</p></div>`;

    const ids = Object.keys(C.jobs); if (!C.jobs[sel]) sel = ids[0];
    const j = C.jobs[sel];
    return `${ML.topbar(`<button class="link" data-act="arBack" aria-label="Back to title">Back</button>`)}<div class="ar-select">
      <h1>Pick your player</h1>
      <div class="ar-roster" role="radiogroup" aria-label="Job">${ids.map(k => `<button class="ar-slot ${k === sel ? 'on' : ''}" role="radio" aria-checked="${k === sel}" data-act="arSel" data-arg="${k}">
        ${svg(JOB_ICON[k] || JOB_ICON.att)}<span>${ML.esc(SHORT[k] || C.jobs[k].role)}</span></button>`).join('')}</div>
      <section class="ar-bio" aria-live="polite">
        <h2>${ML.esc(j.role)}</h2><p class="ar-where">${ML.esc(j.where)}</p>
        <dl>
          <dt>You build</dt><dd>A model that spots a collapsed lung (pneumothorax) on chest X-rays.</dd>
          <dt>Then it powers</dt><dd>A ${j.agent}. ${ML.esc(j.agentLong)}</dd>
          <dt>Your target</dt><dd class="ar-goal">${ML.esc(j.goal)}</dd>
        </dl>
      </section>
      <p class="ar-note">Every player crosses the same four worlds and is scored on the same standards.</p>
      ${ML.btn('Play as ' + ML.esc(SHORT[sel] || j.role), 'pickJob', sel, 'ar-play')}</div>`;
  };
  ML.act.arStart = () => { started = true; ML.render(); };
  ML.act.arBack = () => { started = false; ML.render(); };
  ML.act.arSel = k => { sel = k; const y = ML.$('scr').scrollTop; ML.render(); ML.$('scr').scrollTop = y; };

  /* ---------- tutorial: each slide shows the real game piece it explains ---------- */
  const miniMap = () => `<div class="ar-mini">
    <svg class="edges" viewBox="0 0 100 200" preserveAspectRatio="none"><path class="walked z1" d="M50 28C50 66 26 66 26 104"/><path class="open" d="M26 104C26 140 26 140 26 172"/><path class="open" d="M26 104C26 140 74 140 74 172"/></svg>
    <span class="lv k-stop z1 visited" style="left:50%;top:28px"><span class="num">1</span></span>
    <span class="lv k-quick z1 visited here" style="left:26%;top:104px">${ML.icon('quick')}</span>
    <span class="lv k-task z1 avail" style="left:26%;top:172px">${ML.icon('task')}</span>
    <span class="lv k-hazard z1 avail" style="left:74%;top:172px">${ML.icon('hazard')}</span></div>`;
  const miniEnergy = () => `<div class="ar-demo"><div class="ar-energy">${energy(62)}</div><div class="ar-chips"><span class="g">+10 win a room</span><span>&minus;20 build stop</span></div></div>`;
  const miniBoard = () => `<div class="ar-demo"><ol class="ar-board">${[['Swift Photon', 84], ['Quiet Voxel', 79], [ML.st.nick || 'You', 71]].map(([n, s], i) =>
    `<li class="${i === 2 ? 'me' : ''}"><span>${i + 1}</span><b>${ML.esc(n)}</b><em>${s}</em></li>`).join('')}</ol><p class="ar-cap">Example board</p></div>`;
  const ART = [() => film('attract'), miniMap, miniEnergy, miniBoard];

  const tut = () => {
    const S = ML.tutSlides;
    return `<div class="tut ar-tut"><div class="topbar"><span class="ar-tut-t">How to play</span><button class="link" data-act="tutDone">Skip</button></div>
      <div class="ar-steps" id="tdots">${S.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      <div class="slides" id="slides">${S.map(([h, p], i) => `<section class="slide"><div class="ar-art">${ART[i] ? ART[i]() : ''}</div>
        <p class="ar-step">Step ${i + 1} of ${S.length}</p><h1>${h}</h1><p>${p}</p></section>`).join('')}</div>
      <div class="pad">${ML.btn('Next', 'tutNext', '', '', 'id="tut-next"')}</div></div>`;
  };

  /* ---------- map ---------- */
  const ROW = 96, BANNER = 84, GAP = 18;
  const label = n => n.kind === 'stop' ? ML.stopName(n.id) : n.kind === 'task' || n.kind === 'quick' ? n.task.name : n.kind === 'hazard' ? n.item.title : ML.map.KIND[n.kind];
  const single = n => n.kind === 'stop' || n.main;
  const energy = (c, low) => `<span class="lbl">Compute</span><span class="track"><i style="transform:scaleX(${Math.min(100, c) / 100})"></i></span><b>${c}</b>`;

  const map = () => {
    const rows = ML.map.rows, path = ML.st.path, av = ML.map.avail(), R = ML.map.region(), stopIds = Object.keys(C.stops), done = ML.map.done();
    const per = C.regions.map((_, r) => { const all = rows.filter(x => x.region === r).length, d = rows.filter((x, i) => x.region === r && i < path.length).length; return d / all; });
    const c = ML.st.c;

    // Vertical layout: a banner opens each world, then one row per map row.
    let y = 0; const Y = [], X = [], band = [];
    rows.forEach((row, i) => {
      if (!i || row.region !== rows[i - 1].region) { if (i) { band[band.length - 1].end = y; y += GAP; } band.push({r: row.region, top: y}); y += BANNER; }
      Y.push(y + ROW / 2 - 6);
      X.push(row.nodes.map(n => single(n) ? .5 + (i % 2 ? .18 : -.18) : n.x));
      y += ROW;
    });
    band[band.length - 1].end = y;
    const H = y + 32, xi = (i, n) => X[i][rows[i].nodes.indexOf(n)];

    // Edges: walked trail in its world color, open choices dashed, the road ahead faint.
    // Roads not taken stay on the map, faded, so skipped rooms are still visible.
    let e = `<svg class="edges" viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="height:${H}px">`;
    rows.forEach((row, i) => row.nodes.forEach(n => ML.map.kids(n).forEach(m => {
      const walked = path[i] === n.id && path[i + 1] === m.id, open = path[i] === n.id && av.includes(m.id);
      const mid = (Y[i] + Y[i + 1]) / 2, a = xi(i, n) * 100, b = xi(i + 1, m) * 100;
      e += `<path class="${walked ? 'walked z' + (m.region + 1) : open ? 'open' : i < path.length ? 'gone' : 'ahead'}" d="M${a} ${Y[i]}C${a} ${mid} ${b} ${mid} ${b} ${Y[i + 1]}"/>`;
    })));
    e += '</svg>';

    const worlds = band.map(({r, top, end}) => { const g = C.regions[r], st = r < R || done ? 'cleared' : r === R ? 'cur' : 'locked'; return `<div class="ar-band z${r + 1} ${st}" style="top:${top}px;height:${end - top}px">
      <div class="ar-world"><span class="wn">World ${r + 1}</span><b>${g.name}</b><small>${st === 'cleared' ? 'Cleared' : st === 'locked' ? 'Locked' : g.note}</small><p>${g.about}</p></div></div>`; }).join('');

    const last = path[path.length - 1];
    const nodes = rows.map((row, i) => row.nodes.map(n => {
      const s = path[i] === n.id ? 'visited' + (n.id === last ? ' here' : '') : av.includes(n.id) ? 'avail' : i < path.length ? 'missed' : n.region > R ? 'locked' : '';
      const S = n.kind === 'stop' && C.stops[n.id];
      const inner = S ? `<span class="num">${stopIds.indexOf(n.id) + 1}</span>${S.boss ? `<span class="boss">${S.kind === 'final' ? 'Final' : 'Boss'}</span>` : ''}` : ML.icon(n.kind);
      const showLab = S || s === 'avail' || s === 'missed';
      return `<button class="lv k-${n.kind} z${n.region + 1} ${s}" style="left:${xi(i, n) * 100}%;top:${Y[i]}px" data-act="node" data-arg="${n.id}" aria-label="${ML.esc((S ? 'Build stop: ' : ML.map.KIND[n.kind] + ': ') + label(n))}">${inner}${showLab ? `<span class="lab">${ML.esc(label(n))}</span>` : ''}</button>`;
    }).join('')).join('');

    ML.scrollY = Math.max(0, Y[Math.min(path.length, rows.length - 1)] - 250);
    return `<header class="ar-hud">${ML.topbar(`<b class="t">${ML.esc(ML.st.nick)}</b><small>${ML.esc(ML.job().role)}</small>`)}
      <button class="ar-energy ${c < 15 ? 'low' : ''}" data-act="computeInfo" aria-label="Compute: ${c}. What is Compute?">${energy(c)}</button>
      ${ML.invChips()}<ol class="ar-prog" aria-label="World progress">${C.regions.map((g, r) => `<li class="z${r + 1} ${r === R && !done ? 'cur' : ''}"><span><i style="transform:scaleX(${per[r]})"></i></span>${g.short}</li>`).join('')}</ol></header>
      <div class="ar-map" style="height:${H}px">${worlds}${e}${nodes}</div>`;
  };

  ML.layouts.arcade = {home, map, tut};
})();
