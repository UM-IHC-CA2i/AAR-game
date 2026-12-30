/* The pieces around the story chat (js/story.js): mission brief, comic walk to the Model Lab, the project
   window (first sit-down and after each world), the zoom into the map, and the guided map tour (replaces the
   old tutorial; replay from Help). Text: js/content/story/shared.js (walk, desk, briefModel) and each job file
   (brief, walkText). Shown in #intro, above the map. A tap moves on; a tap during an animation hurries it. */
(() => {
  const C = ML.content, I = ML.intro = {}, box = () => ML.$('intro'), esc = ML.esc;
  const scene = k => ML.story.scene(k), who = k => ML.story.person(k);
  let gen = 0, H = [], onTap = null, open = false;
  const later = (f, ms) => { const g = gen; setTimeout(() => g === gen && f(), ML.calm() ? 0 : ms); };
  const hurry = f => { H.push(f); return () => { H = H.filter(x => x !== f); }; };
  // Type text into el; a tap finishes it. The head next to it stops talking when done.
  const type = (el, text, done) => {
    const g = gen, talk = el.closest('[data-say]') && el.closest('[data-say]').querySelector('.hd');
    const fin = () => { clearInterval(t); off(); el.textContent = text; talk && talk.classList.remove('talk'); done && done(); };
    if (ML.calm()) { el.textContent = text; talk && talk.classList.remove('talk'); return done && done(); }
    let n = 0; const t = setInterval(() => { if (g !== gen) return clearInterval(t); n++; el.textContent = text.slice(0, n); if (n >= text.length) fin(); }, 20);
    const off = hurry(fin);
  };
  const show = cls => { open = true; gen++; H = []; onTap = null; const e = box(); e.className = 'intro ' + cls; e.hidden = false; return e; };
  const close = () => { open = false; gen++; H = []; onTap = null; box().hidden = true; box().innerHTML = ''; };
  // Start what comes next (the chat) under the overlay, then fade the overlay out so the map never flashes between them.
  const handoff = done => {
    const e = box(), g0 = ++gen; H = []; onTap = null; done();
    if (gen !== g0) return; // done opened another overlay scene (e.g. the act comic) in this box
    if (ML.calm()) return close();
    e.classList.add('out'); const g = gen; setTimeout(() => g === gen && close(), 280);
  };
  I.busy = () => open;
  box().addEventListener('click', e => {
    if (e.target.closest('button')) return;
    if (H.length) { const h = H; H = []; h.forEach(f => f()); return; }
    if (onTap) onTap();
  });

  /* ---------- Mission brief: a sheet over the opening chat (box = the chat element) ---------- */
  I.brief = (chat, done) => {
    const b = scene('brief');
    const row = (k, v) => `<div class="ib-row"><b>${k}</b><span>${esc(v)}</span></div>`;
    chat.insertAdjacentHTML('beforeend', `<div class="ib-wrap"><div class="ib-sheet"><span class="ib-k">Mission brief</span><h2>${esc(b.title)}</h2>${ML.ph(b.img)}
      ${row('Problem', b.problem)}${row('Model', scene('briefModel'))}${row('Agent', b.agent)}${row('Good result', b.good)}
      <div class="ib-chips">${C.regions.map((g, r) => `<span class="z${r + 1}">${r + 1} ${esc(g.name)}</span>`).join('')}</div>
      ${ML.btn('Head to the Model Lab', '', '', 'ib-go')}</div></div>`);
    chat.querySelector('.ib-go').onclick = () => {
      chat.insertAdjacentHTML('beforeend', '<div class="ib-black">A little later</div>');
      setTimeout(done, ML.calm() ? 200 : 1100);
    };
  };

  /* ---------- Comic walk: panels slide in one per tap; the hallway pans, the door swings open ---------- */
  const BG = {
    outside: `<rect width="360" height="400" fill="#bcd7ee"/><rect x="40" y="90" width="280" height="240" fill="#dfe3e8"/>${Array.from({length: 20}, (_, i) => `<rect x="${60 + (i % 5) * 52}" y="${110 + Math.floor(i / 5) * 46}" width="32" height="26" fill="#9fb7cc"/>`).join('')}<rect x="150" y="270" width="60" height="60" fill="#7a8794"/><rect x="110" y="62" width="140" height="28" rx="4" fill="#c0392b"/><text x="180" y="82" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="16" fill="#fff">ST. ELM HOSPITAL</text><rect y="330" width="360" height="70" fill="#8fbf7a"/>`,
    hall: `<rect width="360" height="400" fill="#e9ecef"/><path d="M0 0 L130 150 L130 260 L0 400Z" fill="#d5dae0"/><path d="M360 0 L230 150 L230 260 L360 400Z" fill="#cfd5dc"/><path d="M0 400 L130 260 L230 260 L360 400Z" fill="#b9c2cb"/><rect x="130" y="150" width="100" height="110" fill="#f4f6f8"/><path d="M236 140 L272 112 L272 312 L236 276Z" fill="#2f6fb0"/><text x="254" y="168" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="9" fill="#fff">MODEL</text><text x="254" y="180" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="9" fill="#fff">LAB</text>`,
    lab: `<rect width="360" height="400" fill="#e6edf0"/><rect x="20" y="60" width="70" height="200" rx="4" fill="#39424d"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="28" y="${72 + i * 30}" width="54" height="18" fill="#4e5966"/><circle cx="74" cy="${81 + i * 30}" r="3" fill="#5fd38d"/>`).join('')}<rect x="120" y="70" width="210" height="110" fill="#fff" stroke="#c7cdd2" stroke-width="4"/><rect y="270" width="360" height="130" fill="#b9c4cc"/><rect x="120" y="230" width="210" height="14" fill="#8a6a43"/><rect x="150" y="190" width="60" height="40" fill="#2b2f36"/><rect x="240" y="190" width="60" height="40" fill="#2b2f36"/>`,
    // Your own hair and top seen from behind (ML.you(): the player screen look)
    desk: y => `<rect width="360" height="400" fill="#e6edf0"/><rect y="250" width="360" height="150" fill="#8a6a43"/><rect y="250" width="360" height="10" fill="#6f5434"/><rect x="170" y="215" width="20" height="35" fill="#3a3f47"/><rect x="140" y="244" width="80" height="8" rx="3" fill="#3a3f47"/><rect x="104" y="104" width="152" height="114" rx="8" fill="#2b2f36"/><rect class="mon" x="112" y="112" width="136" height="96" fill="#3d6d9a"/><text x="180" y="165" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="13" fill="#fff" opacity=".7">MODEL LAB</text><rect x="128" y="270" width="104" height="16" rx="4" fill="#d5d9de"/><path d="M230 400 Q236 330 290 324 Q344 330 350 400Z" fill="${y.top || '#f5f5f5'}"/><circle cx="290" cy="300" r="32" fill="${y.style === 'bald' ? y.skin : y.hair || '#3b2a20'}"/>`,
    wall: `<rect width="360" height="400" fill="#dfe3e8"/><rect y="300" width="360" height="100" fill="#b9c2cb"/>`,
    // Act comics (story/shared.js comic). Panels show the middle band of the 360x400 art.
    archive: `<rect width="360" height="400" fill="#e6edf0"/>${[0, 1, 2].map(r => `<rect x="0" y="${70 + r * 70}" width="150" height="8" fill="#8a6a43"/>${[0, 1, 2, 3].map(c => `<rect x="${8 + c * 36}" y="${30 + r * 70}" width="30" height="40" fill="${['#c9a46a', '#b88f55', '#d8b77c'][(r + c) % 3]}" stroke="#7a5a33" stroke-width="2"/>`).join('')}`).join('')}<rect y="270" width="360" height="130" fill="#8a6a43"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${30 + k * 16}" y="${190 - k * 4}" width="64" height="80" rx="3" fill="#cfd6dc" stroke="#7a8794" stroke-width="2"/>`).join('')}<rect x="190" y="160" width="140" height="96" rx="6" fill="#2b2f36"/><rect x="198" y="168" width="124" height="72" fill="#3d6d9a"/><text x="260" y="196" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="11" fill="#fff">VENDOR DRIVE</text><rect x="210" y="210" width="100" height="12" rx="4" fill="#cfe3f5"/><rect x="210" y="210" width="92" height="12" rx="4" fill="#47d98f"/><rect x="250" y="256" width="20" height="14" fill="#3a3f47"/>`,
    films: `<rect width="360" height="400" fill="#151a20"/>${[[22, 'DOE, J 1958'], [110, ''], [198, '']].map(([x, t], k) => `<g transform="translate(${x} 130)${k === 2 ? ' rotate(180 35 42)' : ''}"><rect width="70" height="84" rx="3" fill="#20262e" stroke="#0b0e12" stroke-width="2"/><ellipse cx="22" cy="44" rx="12" ry="24" fill="#5d6b78"/><ellipse cx="48" cy="44" rx="12" ry="24" fill="#5d6b78"/>${t ? `<text x="5" y="12" font-family="monospace" font-size="8" fill="#ffd27a">${t}</text>` : ''}</g>`).join('')}<g transform="translate(284 130)"><rect width="60" height="84" rx="3" fill="#20262e" stroke="#0b0e12" stroke-width="2"/><rect x="22" y="8" width="16" height="68" rx="7" fill="#5d6b78"/></g><g font-family="system-ui" font-weight="800" font-size="11" fill="#ff7a6b"><text x="26" y="236">Name</text><text x="112" y="236">A copy</text><text x="196" y="236">Upside down</text><text x="290" y="236">Knee</text></g>`,
    server: `<rect width="360" height="400" fill="#1d2430"/>${[0, 1, 2, 3].map(c => `<rect x="${18 + c * 86}" y="80" width="70" height="250" rx="4" fill="#39424d"/>${[0, 1, 2, 3, 4, 5, 6].map(r => `<rect x="${26 + c * 86}" y="${92 + r * 32}" width="54" height="20" fill="#4e5966"/><circle cx="${72 + c * 86}" cy="${102 + r * 32}" r="3" fill="${(r + c) % 3 ? '#5fd38d' : '#ffb347'}"/>`).join('')}`).join('')}<rect y="330" width="360" height="70" fill="#141a22"/>`,
    curve: `<rect width="360" height="400" fill="#e6edf0"/><rect x="20" y="96" width="320" height="200" rx="8" fill="#2b2f36"/><rect x="30" y="106" width="300" height="180" fill="#f8fafb"/><path d="M50 266 H316 M50 266 V120" stroke="#7a8794" stroke-width="2"/><path d="M52 262 C110 210 150 180 314 166" stroke="#2f6fb0" stroke-width="4" fill="none"/><path d="M52 262 C110 206 150 172 196 168 C240 166 280 184 314 204" stroke="#e3a23a" stroke-width="4" fill="none" stroke-dasharray="7 5"/><g font-family="system-ui" font-weight="800" font-size="11"><text x="226" y="158" fill="#2f6fb0">training score</text><text x="232" y="222" fill="#c27a12">test score</text><text x="140" y="282" fill="#5b6672">passes</text></g>`,
    hospb: `<rect width="360" height="400" fill="#2b3550"/>${[[300, 50], [40, 70], [200, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}<rect x="50" y="110" width="260" height="220" fill="#c9cfd6"/>${Array.from({length: 15}, (_, i) => `<rect x="${70 + (i % 5) * 46}" y="${130 + Math.floor(i / 5) * 46}" width="30" height="26" fill="${i % 4 ? '#ffe28a' : '#6d7a8a'}"/>`).join('')}<rect x="110" y="80" width="140" height="28" rx="4" fill="#2f6fb0"/><text x="180" y="100" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="16" fill="#fff">HOSPITAL B</text><rect x="150" y="270" width="60" height="60" fill="#7a8794"/><rect y="330" width="360" height="70" fill="#3d4a3a"/>`,
    tube: `<rect width="360" height="400" fill="#151a20"/><rect x="100" y="100" width="160" height="200" rx="4" fill="#20262e" stroke="#0b0e12" stroke-width="3"/><ellipse cx="148" cy="200" rx="30" ry="70" fill="#5d6b78"/><ellipse cx="212" cy="200" rx="30" ry="70" fill="#5d6b78"/><path d="M262 250 Q236 236 226 200 Q220 170 224 142" stroke="#f2f2f2" stroke-width="4" fill="none"/><circle cx="232" cy="190" r="34" fill="none" stroke="#ff7a6b" stroke-width="3" stroke-dasharray="6 4"/><rect x="268" y="236" width="80" height="40" rx="8" fill="#ff7a6b"/><text x="308" y="262" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="16" fill="#fff">0.91</text><text x="304" y="194" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="11" fill="#ffd27a">chest tube</text>`,
    reading: `<rect width="360" height="400" fill="#20262e"/><rect x="30" y="110" width="140" height="110" rx="4" fill="#0e1116" stroke="#3a3f47" stroke-width="4"/><rect x="190" y="110" width="140" height="110" rx="4" fill="#0e1116" stroke="#3a3f47" stroke-width="4"/><ellipse cx="80" cy="166" rx="16" ry="34" fill="#4a5560"/><ellipse cx="120" cy="166" rx="16" ry="34" fill="#4a5560"/><ellipse cx="240" cy="166" rx="16" ry="34" fill="#4a5560"/><ellipse cx="280" cy="166" rx="16" ry="34" fill="#4a5560"/><rect y="270" width="360" height="130" fill="#3a2f26"/><rect x="40" y="250" width="280" height="20" fill="#5a4636"/>`,
    worklist: `<rect width="360" height="400" fill="#1d2430"/><rect x="40" y="70" width="280" height="250" rx="8" fill="#2b2f36"/><rect x="50" y="80" width="260" height="230" fill="#f8fafb"/><text x="64" y="106" font-family="system-ui" font-weight="800" font-size="13" fill="#2b2f36">OVERNIGHT WORKLIST</text>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="62" y="${120 + i * 30}" width="236" height="22" rx="4" fill="${i === 0 ? '#ffd9d3' : '#e6edf0'}"/><text x="72" y="${135 + i * 30}" font-family="monospace" font-size="10" fill="#2b2f36">Chest X-ray  ${String(2 + i).padStart(2, '0')}:1${i}</text>${i === 0 ? `<text x="236" y="${135 + i * 30}" font-family="system-ui" font-weight="800" font-size="10" fill="#c0392b">URGENT</text>` : ''}`).join('')}`,
    agent: `<rect width="360" height="400" fill="#e6edf0"/>${[['READ', 70, 170], ['ASK MODEL', 290, 170], ['SORT', 290, 282], ['ALERT', 70, 282]].map(([t, x, y]) => `<rect x="${x - 52}" y="${y - 24}" width="104" height="48" rx="10" fill="#2f6fb0"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="12" fill="#fff">${t}</text>`).join('')}<g stroke="#2b2f36" stroke-width="3" fill="none"><path d="M126 170 H234"/><path d="M290 194 V258"/><path d="M234 282 H126"/><path d="M70 258 V194"/></g><circle cx="180" cy="226" r="30" fill="#fff" stroke="#2b2f36" stroke-width="3"/><text x="180" y="231" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="13" fill="#2b2f36">AGENT</text>`
  };
  const art = (k, y) => `<div class="ic-bg"><svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMid slice">${typeof BG[k] === 'function' ? BG[k](y || {}) : BG[k]}</svg></div>`;
  const door = () => `${art('wall')}<div class="ic-swing">${art('lab')}<div class="ic-leaf"><span>MODEL<br>LAB</span></div></div>`;
  // The walk to the lab (keeps the box open for the project window).
  I.walk = done => I.comic(scene('walk'), done, scene('walkText'), true);
  /* Comic: W = panels {bg, caption | who + text + mood}; T = replacement texts. Act comics (scene.comic) fade
     into the chat; keep leaves the box open for what comes next (the walk). No panels: straight to done. */
  I.comic = (W, done, T = [], keep) => {
    if (!W || !W.length) return done();
    const you = ML.you() || {};
    const e = show('comic'); e.innerHTML = '<div class="ic-strip"></div><p class="ic-hint">Tap to continue</p>';
    const strip = e.firstElementChild;
    let i = 0;
    const panel = () => {
      const p = W[i], t = T[i] || p.caption || p.text; i++;
      const bg = p.bg === 'door' ? door() : art(p.bg, you);
      strip.insertAdjacentHTML('beforeend', `<div class="ic-panel ${p.bg === 'hall' ? 'pan' : ''}" ${p.who ? 'data-say' : ''}>${bg}
        ${p.who ? `<div class="ic-head">${ML.face(who(p.who).look, p.mood, 120, 'talk')}</div><div class="ic-sb"><b>${esc(who(p.who).name)}:</b> <span class="tx"></span></div>` : `<span class="ic-cap">${esc(t)}</span>`}</div>`);
      const pn = strip.lastElementChild;
      strip.scrollTo({top: strip.scrollHeight, behavior: ML.calm() ? 'auto' : 'smooth'});
      if (p.bg === 'door') requestAnimationFrame(() => requestAnimationFrame(() => pn.querySelector('.ic-leaf').classList.add('open')));
      const next = () => { onTap = i < W.length ? panel : () => { onTap = null; keep ? done() : handoff(done); }; };
      if (p.who) { onTap = null; type(pn.querySelector('.tx'), t, next); } else next();
    };
    panel();
  };

  /* ---------- Project window: grows out of the lab monitor (first time) or fades in (after a world).
     r = the folder to open now (0-3); 4 = all done. Folders before r are checked, after r locked. ---------- */
  const check = '<path d="M5 12l5 5 9-10"/>';
  I.desk = (r, done) => {
    const e = open ? box() : show('desk');
    const mon = [...e.querySelectorAll('.mon')].pop(), say = (scene('desk') || [])[r];
    e.querySelector('.ic-hint') && e.querySelector('.ic-hint').remove();
    e.insertAdjacentHTML('beforeend', '<div class="if-front"></div>');
    const f = e.lastElementChild;
    if (mon && !ML.calm()) {
      const a = mon.getBoundingClientRect(), s = e.getBoundingClientRect();
      f.style.transformOrigin = '0 0';
      f.style.transform = `translate(${a.left - s.left}px,${a.top - s.top}px) scale(${a.width / s.width},${a.height / s.height})`;
      f.getBoundingClientRect();
      f.style.transition = 'transform .75s cubic-bezier(.7,0,.2,1)'; f.style.transform = 'none';
    }
    const fold = (g, k) => { const st = k < r ? 'done' : k === r ? 'on' : 'lk';
      return `<button class="if-fold ${st}" data-k="${k}" style="animation-delay:${k * 70}ms" ${st === 'on' ? '' : 'disabled'}><svg viewBox="0 0 46 36" aria-hidden="true"><path d="M2 6 h14 l5 5 h23 v23 h-42z" style="fill:var(--z${k + 1})"/></svg>
        <b>${esc(g.name)}</b><small>${esc(g.about)}</small>${st === 'done' ? `<span class="if-tag ok"><svg viewBox="0 0 24 24">${check}</svg>Done</span>` : st === 'lk' ? '<span class="if-tag">Locked</span>' : '<span class="if-tag go">Open</span>'}</button>`; };
    const fill = () => {
      if (f.querySelector('.if-in')) return; off();
      f.style.transition = 'none'; f.style.transform = 'none';
      const p = say && who(say.who);
      f.innerHTML = `<div class="if-in"><div class="if-win"><div class="if-bar"><i></i><i></i><i></i><span>Model Lab</span></div><div class="if-body">
        <div class="if-k">Project &middot; ${esc(ML.job().role)}</div><h3>${esc(scene('project') || 'Model')}</h3>
        <div class="if-prog">${C.regions.map((g, k) => `<div class="z${k + 1} ${k < r ? 'full' : ''}"><i></i><small>${esc(g.short)}</small></div>`).join('')}</div>
        <div class="if-grid">${C.regions.map(fold).join('')}</div></div></div>
        ${p ? `<div class="if-say" data-say>${ML.face(p.look, say.mood, 46, 'talk')}<div class="ch-b"><b class="ch-who">${esc(p.name)} <small>${esc(p.role || '')}</small></b><p class="tx"></p></div></div>` : ''}
        ${r > 3 ? ML.btn('See how it went', '', '', 'if-end') : ''}</div>`;
      if (p) type(f.querySelector('.tx'), say.text);
      const go = f.querySelector('.if-fold.on'), end = f.querySelector('.if-end');
      // The tapped folder grows into a world-color card (World n, name), then the chat opens under it and the card fades.
      if (go) go.onclick = () => {
        if (H.length) { const h = H; H = []; h.forEach(x => x()); }
        go.onclick = null;
        const k = +go.dataset.k, g = C.regions[k], b = go.getBoundingClientRect(), s = e.getBoundingClientRect();
        f.classList.add('pick'); go.classList.add('picked');
        e.insertAdjacentHTML('beforeend', `<div class="if-open z${k + 1}"><div class="if-oin"><span>World ${k + 1}${g.place ? ' &middot; ' + esc(g.place) : ''}</span><h2>${esc(g.name)}</h2><p>${esc(g.about)}</p></div></div>`);
        const o = e.lastElementChild;
        if (!ML.calm()) { o.style.transform = `translate(${b.left - s.left}px,${b.top - s.top}px) scale(${b.width / s.width},${b.height / s.height})`; o.getBoundingClientRect(); }
        o.classList.add('grow'); o.style.transform = 'none';
        let left = false; const fin = () => { if (left) return; left = true; off2(); handoff(done); };
        const off2 = hurry(fin); later(fin, 1500);
      };
      if (end) end.onclick = () => handoff(done);
    };
    const off = hurry(fill); later(fill, mon ? 780 : 0);
  };

  /* ---------- Into the map: zoom in, then the tour on the first run ---------- */
  I.land = () => {
    ML.render();
    const m = document.querySelector('.ar-map');
    if (m && !ML.calm()) m.classList.add('enter');
    if (!ML.st.toured) later(I.tour, 900);
  };

  /* ---------- Guided tour: a full pan, then spotlight stops with a cast head ---------- */
  const TOUR = [
    {at: 'pan', who: 'jordan', m: 'h', t: 'This is the whole project, top to bottom: four worlds (Data, Build, Post-processing, Application), then the reading room.'},
    {at: '.tok', who: 'jordan', m: 'h', t: 'That head is you. A pulsing ring marks where you can go next. Tap it to hop along the trail.'},
    {at: 'row:1-2', who: 'priya', t: 'You can only hop to a room linked to where you stand. Rooms are mini-games, speed rounds, events, hazards and free supplies.'},
    {at: '[data-arg="clean"]', who: 'jordan', t: 'Numbered squares are build steps. Everyone passes them, and this is where you make the real choices.'},
    {at: '.ar-energy', who: 'priya', t: 'Compute is computer time, the money of the game. Rooms earn it; build steps spend it.'},
    {at: '[data-arg="src"]', who: 'jordan', m: 'h', t: 'Stop 1 is the archive, where you pick your films. Tap it when you are ready. Help can replay this tour.', end: true}
  ];
  const scr = () => ML.$('scr');
  // Smooth scroll of the map; a tap jumps to the end.
  const scrollTo = (to, ms, done) => {
    const s = scr(); to = Math.max(0, Math.min(to, s.scrollHeight - s.clientHeight));
    const from = s.scrollTop, t0 = performance.now(), g = gen;
    if (ML.calm() || Math.abs(to - from) < 2) { s.scrollTop = to; return done && done(); }
    let end = false; const fin = () => { if (end) return; end = true; off(); s.scrollTop = to; done && done(); };
    const off = hurry(fin);
    const f = now => { if (g !== gen || end) return; const k = Math.min(1, (now - t0) / ms), q = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      s.scrollTop = from + (to - from) * q; k < 1 ? requestAnimationFrame(f) : fin(); };
    requestAnimationFrame(f);
  };
  const centerOn = el => { const r = el.getBoundingClientRect(), m = scr().getBoundingClientRect(); return scr().scrollTop + r.top - m.top + r.height / 2 - scr().clientHeight * .55; };
  const els = sel => {
    if (!sel.startsWith('row:')) return [document.querySelector(sel)].filter(Boolean);
    const [a, b] = sel.slice(4).split('-').map(Number);
    return ML.map.rows.slice(a, (b || a) + 1).flatMap(r => r.nodes.map(n => document.querySelector(`.ar-map [data-arg="${n.id}"]`))).filter(Boolean);
  };
  const rectOf = list => {
    const s = box().getBoundingClientRect(), rs = list.map(e => e.getBoundingClientRect()), lab = list.some(e => e.querySelector('.lab')) ? 24 : 0;
    const x1 = Math.min(...rs.map(r => r.left)), x2 = Math.max(...rs.map(r => r.right)), y1 = Math.min(...rs.map(r => r.top)), y2 = Math.max(...rs.map(r => r.bottom)) + lab;
    const pad = 8, grow = Math.max(0, 110 - (x2 - x1)) / 2;
    const x = Math.max(4, x1 - s.left - pad - grow), w = Math.min(s.width - 4, x2 - s.left + pad + grow) - x;
    return {x, y: y1 - s.top - pad, w, h: y2 - y1 + pad * 2};
  };
  I.tour = () => {
    if (ML.st.screen !== 'map' || !document.querySelector('.ar-map')) return;
    const e = show('tour'); e.innerHTML = '<div class="it-ring"></div>';
    document.querySelector('.ar-map').classList.add('touring');
    step(0);
  };
  const step = k => {
    const st = TOUR[k], ring = box().querySelector('.it-ring'); onTap = null; ring.classList.remove('on');
    box().querySelectorAll('.it-cap').forEach(x => x.remove());
    if (st.at === 'pan') { caption(st, k, false); scr().scrollTop = 0; return later(() => scrollTo(1e6, 3200, () => later(() => scrollTo(0, 1400), 300)), 300); }
    const list = els(st.at);
    if (!list.length) return step(k + 1);
    const go = () => { const r = rectOf(list);
      Object.assign(ring.style, {left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px'}); ring.classList.add('on');
      caption(st, k, r.y + r.h / 2 > box().clientHeight * .5); };
    if (list[0].closest('.ar-hud, .rail')) return go();
    scrollTo(centerOn(list[0]) + (st.at.startsWith('row:') ? 40 : 0), 450, go);
  };
  const caption = (st, k, top) => {
    const p = who(st.who);
    box().insertAdjacentHTML('beforeend', `<div class="it-cap ${top ? 'top' : ''}" data-say>${ML.face(p.look, st.m, 48, 'talk')}<div class="it-ct">
      <div class="it-nm">${esc(p.name)} <small>${esc(p.role || '')}</small></div><p class="tx"></p>
      ${st.end ? ML.btn('Start my run', '', '', 'it-go') : ''}
      <div class="it-cf"><div class="it-dots">${TOUR.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
      ${st.end ? '' : '<span class="it-tap">tap to continue</span><button class="link it-skip">Skip tour</button>'}</div></div></div>`);
    const c = box().lastElementChild;
    c.querySelectorAll('.it-skip, .it-go').forEach(b => b.onclick = finishTour);
    type(c.querySelector('.tx'), st.t, () => { if (!st.end) onTap = () => step(k + 1); });
  };
  const finishTour = () => {
    close(); ML.st.toured = true; ML.save();
    const m = document.querySelector('.ar-map'); m && m.classList.remove('touring');
    const a = document.querySelector('.ar-map .lv.avail'); a && scrollTo(centerOn(a), 450);
  };
  // Help: replay the tour (from the map).
  ML.act.tutReplay = () => {
    ML.closeSheet();
    if (!ML.st.job) return ML.toast('Pick a job first; the tour runs on the map');
    if (ML.st.screen !== 'map') ML.go('map');
    I.tour();
  };
  // Resets and job switches close whatever is showing.
  I.stop = () => { if (open) { close(); const m = document.querySelector('.ar-map'); m && m.classList.remove('touring'); } };
})();
