/* Look C, Field Kit: a stacked deck of job cards; "choose your next door" map with a
   compact progress track and the full map in a sheet. */
(() => {
  const C = ML.content, E = () => ML.econ();
  const keys = () => Object.keys(C.jobs);
  let top = 0; // index of the job card on top of the deck

  /* ---------- home: swipe through stacked cards ---------- */
  const card = (k, depth) => {
    const j = C.jobs[k];
    return `<article class="fk-card" data-depth="${depth}" style="--d:${depth}" ${depth ? 'aria-hidden="true"' : ''}>
      <div class="eb">${ML.esc(j.where)}</div><h2>${ML.esc(j.role)}</h2>${ML.ph(j.role + ' scene')}
      <div class="kv"><b>Then your model powers</b>A ${j.agent}. ${ML.esc(j.agentLong)}</div>
      <div class="kv"><b>Your target</b>${ML.esc(j.goal)}</div>
      ${depth ? '' : ML.btn('Play as ' + ML.esc(j.role), 'pickJob', k)}</article>`;
  };
  const deck = () => { const ks = keys(); return [2, 1, 0].map(d => card(ks[(top + d) % ks.length], d)).join(''); };
  const home = () => `${ML.topbar(`<div class="eb">${C.config.eyebrow}</div>`)}<div class="pad tight"><h1>${C.config.title}</h1>
    <p>You build a model that spots a collapsed lung (pneumothorax) on chest X-rays. ${ML.hello()}</p></div>
    <div class="fk-deck" id="deck">${deck()}</div>
    <div class="fk-nav"><button class="fk-arrow" data-act="fkDeal" data-arg="-1" aria-label="Previous job"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span id="deck-n">${top + 1} of ${keys().length}</span>
      <button class="fk-arrow" data-act="fkDeal" data-arg="1" aria-label="Next job"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <p class="small center">Swipe the top card to see the next job.</p>`;

  // Fly the top card out, then redraw only the deck.
  const deal = dir => {
    const d = ML.$('deck'); if (!d) return;
    const topCard = d.querySelector('[data-depth="0"]');
    const done = () => { top = (top + (dir > 0 ? 1 : keys().length - 1)) % keys().length; d.innerHTML = deck(); ML.$('deck-n').textContent = `${top + 1} of ${keys().length}`; };
    if (ML.calm() || !topCard) return done();
    topCard.style.transition = 'transform .22s ease-in, opacity .22s ease-in';
    topCard.style.transform = `translateX(${dir > 0 ? -120 : 120}%) rotate(${dir > 0 ? -12 : 12}deg)`;
    topCard.style.opacity = '0';
    setTimeout(done, 200);
  };
  ML.act.fkDeal = a => deal(+a);

  // Swipe: drag the top card with the finger (transform only).
  let sx = null, sy = 0, dx = 0, el = null;
  document.addEventListener('pointerdown', e => {
    const c = e.target.closest('#deck [data-depth="0"]');
    if (!c || e.target.closest('button')) return;
    el = c; sx = e.clientX; sy = e.clientY; dx = 0; el.style.transition = 'none';
  }, {passive: true});
  document.addEventListener('pointermove', e => {
    if (sx == null) return;
    dx = e.clientX - sx;
    if (Math.abs(e.clientY - sy) > Math.abs(dx) + 10 && Math.abs(dx) < 10) { sx = null; el.style.transform = ''; return; }
    el.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  }, {passive: true});
  const up = () => {
    if (sx == null) return; sx = null;
    if (Math.abs(dx) > 60) return deal(dx < 0 ? 1 : -1);
    el.style.transition = 'transform .2s ease-out'; el.style.transform = '';
  };
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);

  /* ---------- map: choose your next door ---------- */
  const clip = (s, n = 90) => (s = String(s)).length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '...' : s;
  const door = n => {
    const e = E(), S = n.kind === 'stop' ? C.stops[n.id] : null;
    let kind = ML.map.KIND[n.kind], title, blurb, rr;
    if (S) {
      const costs = (S.opts || [[0]]).map(o => o[1]);
      kind = S.kind === 'final' ? 'Last stop' : 'Build stop ' + (Object.keys(C.stops).indexOf(n.id) + 1);
      title = ML.stopName(n.id); blurb = clip(S.what);
      rr = S.kind === 'final' ? 'Your call on a real-looking case' : `Spend ${Math.min(...costs)} to ${Math.max(...costs)} Compute`;
    } else if (n.kind === 'task') { title = n.task.name; blurb = clip(n.task.blurb); rr = `Win ${ML.signed(e.taskWin)}, lose ${e.taskLose}`; }
    else if (n.kind === 'quick') { title = n.task.name; blurb = clip(n.task.blurb); rr = `${ML.signed(e.quickRight)} per card, ${e.quickWrong} per miss`; }
    else if (n.kind === 'chest' || n.kind === 'mystery' || n.kind === 'shop') { title = kind; blurb = {chest: 'Tap it open for Compute or a power-up.', mystery: 'Treasure or trouble. Flip to find out.', shop: 'Spend Compute on power-ups.'}[n.kind]; rr = n.kind === 'mystery' ? 'Random' : n.kind === 'shop' ? 'Optional' : 'No risk'; }
    else if (n.kind === 'event') { title = n.item.title; blurb = 'A situation to judge. Make the safer call.'; rr = `Good call ${ML.signed(e.eventGood)}, risky ${e.eventRisky}`; }
    else if (n.kind === 'cache') { title = C.cacheText.title; blurb = C.cacheText.text; rr = `${ML.signed(e.cache)} Compute, no risk`; }
    else { title = n.item.title; blurb = 'Answer right to pass.' + (n.main ? ' It sits on the main route.' : ''); rr = `Pass ${ML.signed(e.hazardPass)}, fail ${e.hazardFail} and back one row`; }
    return `<button class="fk-door z${n.region + 1} k-${n.kind}" data-act="node" data-arg="${n.id}">
      <span class="fk-kind">${n.kind === 'stop' ? '<svg viewBox="0 0 24 24"><path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5"/></svg>' : ML.icon(n.kind)}${kind}</span>
      <b>${ML.esc(title)}</b><small>${ML.esc(blurb)}</small><span class="fk-rr">${rr}</span></button>`;
  };

  const map = () => {
    const rows = ML.map.rows, path = ML.st.path, av = ML.map.avail(), R = ML.map.region(), cur = path.length;
    const track = C.regions.map((g, r) => `<div class="fk-seg z${r + 1} ${r === R ? 'cur' : ''}"><em>${g.short}</em><span>${rows.map((row, i) => row.region !== r ? '' :
      `<i class="${i < cur ? 'on' : i === cur ? 'now' : ''} ${row.nodes[0].kind === 'stop' ? 'st' : ''}"></i>`).join('')}</span></div>`).join('');
    const picks = Object.keys(C.stops).filter(id => ML.st.picks[id] != null);
    return `<header class="mh">${ML.topbar(`<b class="t">${ML.esc(ML.job().role)}</b>`)}<div class="row">${ML.battery()}<span class="goal">Target: ${ML.esc(ML.job().goal)}</span></div>
      <div class="fk-track">${track}</div></header>
      <div class="pad"><div class="eb z${R + 1} fk-reg">Region ${R + 1}: ${C.regions[R].name} &middot; ${C.regions[R].about}</div>
      <h1>Choose your next door</h1>
      <div class="fk-doors n${av.length}">${av.map(id => door(ML.map.nodes[id])).join('')}</div>
      ${ML.btn('View full map', 'fkMap', '', 'alt center')}
      <div class="panel"><div class="eb">Your build so far</div>${picks.map(id => `<div class="li"><b>${ML.esc(ML.stopName(id))}</b><small>${ML.esc(C.stops[id].opts[ML.st.picks[id]][0])}</small></div>`).join('') || '<small>Nothing built yet. Build stops are marked with a house.</small>'}</div></div>`;
  };
  ML.act.fkMap = () => {
    const m = ML.map.draw();
    ML.sheet(`<div class="eb">Full map</div><h2>All four regions</h2><p class="small">Glowing rooms are the ones you can enter now.</p>
      <div class="pad legend">${ML.map.ROOMS.map(k => `<span>${ML.icon(k)}${ML.map.KIND[k]}</span>`).join('')}</div>${m.html}${ML.btn('Close', 'close', '', 'alt')}`);
    ML.$('sheet').scrollTop = Math.max(0, m.y - 120);
  };

  ML.layouts.fieldkit = {home, map};
})();
