/* Look B, Arcade: cabinet marquee title, character-select job screen, and a level-select map with one
   band per world. Gamey layer: uneven rooms, dotted trail, theme cartoons (js/layouts/decor.js), the YOU token that hops, reward pops. */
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
    return `${ML.topbar(`<button class="link" data-act="arBack" aria-label="Back to title">Back</button><span class="eb">Step 1 of 3</span>`)}<div class="ar-select pl">
      <div class="steps"><i class="on"></i><i></i><i></i></div>
      <h1>Pick your job</h1>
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
      <h2 class="look-h">Pick a theme</h2>${ML.lookPicker()}
      <p class="ar-note">Every player crosses the same four worlds and is scored on the same standards.</p>
      ${ML.btn('Play as ' + ML.esc(SHORT[sel] || j.role), 'pickJob', sel, 'ar-play')}</div>`;
  };
  // The job being looked at on the select screen (null on the title screen, which stays plain Arcade).
  ML.selJob = () => started ? (C.jobs[sel] ? sel : Object.keys(C.jobs)[0]) : null;
  ML.act.arStart = () => { started = true; ML.render(); };
  ML.act.arBack = () => { started = false; ML.render(); };
  ML.act.arSel = k => { sel = k; const y = ML.$('scr').scrollTop; ML.render(); ML.$('scr').scrollTop = y; };

  /* ---------- map ---------- */
  const ROW = 96, BANNER = 96, GAP = 18;
  const JIT = [-10, 8, -3, 11, -7, 4, 9, -12]; // small vertical offsets so rooms in a row do not line up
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
    const H = y + 32, xi = (i, n) => X[i][rows[i].nodes.indexOf(n)], W = ML.$('scr').clientWidth || 390;
    const yy = (i, n) => { const j = rows[i].nodes.indexOf(n); return Y[i] + (rows[i].nodes.length > 1 ? JIT[(i * 3 + j * 5) % JIT.length] : 0); };

    // Edges: walked trail in its world color, open choices dashed, the road ahead faint.
    // Roads not taken stay on the map, faded, so skipped rooms are still visible.
    let e = `<svg class="edges" viewBox="0 0 ${W} ${H}" style="height:${H}px">`;
    const trails = [], rooms = [];
    rows.forEach((row, i) => row.nodes.forEach(n => { rooms.push({x: xi(i, n) * W, y: yy(i, n)}); ML.map.kids(n).forEach(m => {
      const walked = path[i] === n.id && path[i + 1] === m.id, open = path[i] === n.id && av.includes(m.id);
      const y1 = yy(i, n), y2 = yy(i + 1, m), mid = (y1 + y2) / 2, a = xi(i, n) * W, b = xi(i + 1, m) * W;
      // Points along the curve so the decor (js/layouts/decor.js) stays off the trail.
      trails.push(Array.from({length: 13}, (_, k) => { const t = k / 12, u = 1 - t; return [a * (u ** 3 + 3 * u * u * t) + b * (3 * u * t * t + t ** 3), y1 * (u ** 3 + 3 * u * u * t) + mid * 3 * u * t + y2 * t ** 3]; }));
      e += `<path class="${walked ? 'walked z' + (m.region + 1) : open ? 'open' : i < path.length ? 'gone' : 'ahead'}" d="M${a} ${y1}C${a} ${mid} ${b} ${mid} ${b} ${y2}"/>`;
    }); }));
    e += '</svg>';

    const worlds = band.map(({r, top, end}) => { const g = C.regions[r], st = r < R || done ? 'cleared' : r === R ? 'cur' : 'locked', h = end - top; return `<div class="ar-band z${r + 1} ${st}" style="top:${top}px;height:${h}px">
      <div class="ar-world"><span class="wn">World ${r + 1}${g.place ? ` &middot; ${g.place}` : ''}</span><b>${g.name}</b><small>${st === 'cleared' ? 'Cleared' : st === 'locked' ? 'Locked' : g.note}</small><p>${g.about}</p></div></div>`; }).join('');

    const last = path[path.length - 1];
    const nodes = rows.map((row, i) => row.nodes.map(n => {
      const s = path[i] === n.id ? 'visited' + (n.id === last ? ' here' : '') : av.includes(n.id) ? 'avail' : i < path.length ? 'missed' : n.region > R ? 'locked' : '';
      const S = n.kind === 'stop' && C.stops[n.id];
      const inner = S ? `<span class="num">${stopIds.indexOf(n.id) + 1}</span>${S.boss ? `<span class="boss">${S.kind === 'final' ? 'Final' : 'Boss'}</span>` : ''}` : ML.icon(n.kind) + (n.boss ? '<span class="boss">Boss</span>' : '');
      const showLab = S || n.boss || s === 'avail' || s === 'missed';
      return `<button class="lv k-${n.kind} z${n.region + 1} ${n.boss ? 'bossg' : ''} ${rows[i].nodes.length > 3 ? 'w4' : ''} ${s}" style="left:${xi(i, n) * 100}%;top:${yy(i, n)}px" data-act="node" data-arg="${n.id}" aria-label="${ML.esc((S ? 'Build stop: ' : ML.map.KIND[n.kind] + ': ') + label(n))}">${inner}${showLab ? `<span class="lab">${ML.esc(label(n))}</span>` : ''}</button>`;
    }).join('')).join('');

    // YOU token: on the room you stand on, or just left of a build stop (and of stop 1 before you start).
    const at = last ? ML.map.nodes[last] : rows[0].nodes[0], ai = at.row, side = at.kind === 'stop' ? -50 : 0;
    tok = {x: xi(ai, at) * W + side, y: yy(ai, at), id: at.id, n: path.length};
    const you = ML.you();
    const token = `<div class="tok" style="left:${tok.x}px;top:${tok.y}px">${ML.face(you, 'h', 44)}<b>YOU</b></div>`;
    ML.scrollY = Math.max(0, Y[Math.min(path.length, rows.length - 1)] - 250);
    return `<header class="ar-hud">${ML.topbar(`<div class="who"><b class="t">${ML.esc(ML.st.nick)}</b><small>${ML.esc(ML.job().role)}</small></div>`)}
      <button class="ar-energy ${c < 15 ? 'low' : ''}" data-act="computeInfo" aria-label="Compute: ${c}. What is Compute?">${energy(c)}</button>
      ${ML.invChips()}<ol class="ar-prog" aria-label="World progress">${C.regions.map((g, r) => `<li class="z${r + 1} ${r === R && !done ? 'cur' : ''}"><span><i style="transform:scaleX(${per[r]})"></i></span>${g.short}</li>`).join('')}</ol></header>
      <div class="ar-map" style="height:${H}px">${worlds}${ML.decor(ML.theme(), W, H, rooms, trails, band)}${e}${nodes}${token}</div>`;
  };

  /* After the map is drawn: when you moved one room on, the token hops from the old spot, then a pop
     (+Compute, or Step done at a build stop) and a small burst. */
  let tok = null, was = null;
  const afterMap = () => {
    const now = tok, prev = was, c = ML.st.c; was = Object.assign({c}, now);
    if (!prev || now.n !== prev.n + 1 || ML.intro.busy()) return;
    const m = document.querySelector('.ar-map'), t = m.querySelector('.tok'), n = ML.map.nodes[now.id];
    if (!ML.calm()) {
      const dx = prev.x - now.x, dy = prev.y - now.y;
      t.animate([{transform: `translate(${dx}px,${dy}px)`}, {transform: `translate(${dx / 2}px,${dy / 2 - 36}px) scale(1.12)`, offset: .5},
        {transform: 'scale(1.14,.86)', offset: .85}, {transform: 'none'}], {duration: 480, easing: 'cubic-bezier(.45,0,.4,1)'});
    }
    setTimeout(() => {
      if (!m.isConnected) return;
      const d = c - prev.c, el = m.querySelector(`[data-arg="${now.id}"]`), x = el.offsetLeft, y = el.offsetTop;
      const txt = n.kind === 'stop' ? `Step ${Object.keys(C.stops).indexOf(now.id) + 1} done` : d ? `${ML.signed(d)} Compute` : '';
      const col = n.kind === 'stop' ? `var(--z${n.region + 1})` : d > 0 ? 'var(--good)' : 'var(--bad)';
      if (!ML.calm()) m.insertAdjacentHTML('beforeend', `<div class="ar-burst" style="left:${x}px;top:${y}px">${Array.from({length: 10}, (_, k) => `<i style="--a:${k * 36 + 8}deg;--c:var(--z${k % 4 + 1})"></i>`).join('')}</div>`);
      if (txt) m.insertAdjacentHTML('beforeend', `<div class="ar-pop" style="left:${Math.max(64, Math.min(m.clientWidth - 64, x))}px;top:${y - 26}px;--c:${col}">${txt}</div>`);
      if (d) { const b = document.querySelector('.ar-energy'); b && b.classList.add('bump'); }
      setTimeout(() => m.querySelectorAll('.ar-burst, .ar-pop').forEach(x => x.remove()), 1200);
    }, ML.calm() ? 0 : 440);
  };

  ML.layouts.arcade = {home, map, afterMap};
})();
