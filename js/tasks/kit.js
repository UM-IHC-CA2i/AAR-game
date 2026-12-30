/* Shared parts for mini-games: intro card, play stage, result card, drag helper, timer.
   A mechanic (js/tasks/<play>.js) is ML.tasks[play] = {run(ctx)}: draw with ML.kit.stage(ctx, html),
   then call ML.kit.result(ctx, {right, total, misses}) when the round ends. */
(() => {
  const E = () => ML.econ();
  const VERB = {swipe: 'Swipe', tap: 'Tap', hold: 'Hold', drag: 'Drag', stop: 'Tap', dial: 'Slide', slider: 'Slide', catch: 'Drag', match: 'Flip', window: 'Drag', trace: 'Draw', balance: 'Tap', alerts: 'Tap', belt: 'Tap', box: 'Drag', darts: 'Tap', grid: 'Tap', order: 'Tap', groups: 'Slide', shift: 'Tap', hall: 'Tap', dash: 'Tap', ski: 'Tap', sneak: 'Tap', split: 'Drag', paint: 'Paint', spot: 'Tap', lanes: 'Tap', fixer: 'Tap', conf: 'Tap', measure: 'Drag', std: 'Tap', lines: 'Tap', hang: 'Tap'};
  const HOW = {swipe: 'left or right', tap: 'the right ones', hold: 'and let go', drag: 'into the box', stop: 'at the right moment', dial: 'then press Go', slider: 'to follow the band', catch: 'the tray', match: 'two at a time', window: 'on the film', trace: 'along the edge', balance: 'to keep it level', alerts: 'the real ones', belt: 'the bad films off the belt', box: 'a box around the finding', darts: 'where the model should look', grid: 'the right box for each case', order: 'in the right order', groups: 'one cutoff for every group', shift: 'the film the model got wrong', hall: 'left or right to steer the cart', dash: 'where you want to walk', ski: 'left for a small step, right for a big one', sneak: 'to place walls, then run', split: 'each film into a set', paint: 'over the collapsed area', spot: 'each difference', lanes: 'a lane for each film', fixer: 'the wrong word, then the fix', conf: 'the best answer', measure: 'a line across the gap', std: 'one format for each record', lines: 'each tube tip, then judge it', hang: 'the films in time order'};
  const kit = ML.kit = {};

  /* A small looping hand that acts out the gesture. Pure CSS motion (see css/games.css). */
  const LIKE = {belt: 'tap', darts: 'tap', grid: 'tap', order: 'tap', shift: 'tap', box: 'drag', groups: 'slider', hall: 'tap', dash: 'tap', ski: 'tap', sneak: 'tap', split: 'drag', paint: 'trace', spot: 'tap', lanes: 'tap', fixer: 'tap', conf: 'tap', measure: 'drag', std: 'tap', lines: 'tap', hang: 'tap'};
  kit.hand = play => `<div class="hand g-${LIKE[play] || play}" aria-hidden="true"><i class="trail"></i><i class="tip"></i></div>`;

  /* ---------- intro card ---------- */
  kit.intro = ctx => {
    const t = ctx.task, e = E(), quick = t.type === 'quick', inv = ML.st.inv, pay = kit.pay(t);
    ML.sheet(
      ML.head(t.badge || (quick ? 'quick' : 'task'), t.ribbon || (quick ? 'Speed round' : 'Mini-game'), t.name) +
      `<p class="rc-blurb">${ML.esc(t.blurb)}</p>` +
      (t.steps ? `<ol class="rc-steps">${t.steps.map(x => `<li>${ML.esc(x)}</li>`).join('')}</ol>` : '') +
      `<div class="rc-how">${kit.hand(t.play)}<div><b>${VERB[t.play] || 'Play'}</b><span>${HOW[t.play] || ''}</span></div></div>` +
      ML.loot([[quick ? ML.signed(pay[0]) + ' per card' : ML.signed(t.win ?? e.taskWin) + ' win', 'g'],
               quick && !pay[1] ? ['No loss on a miss', 't'] : [quick ? pay[1] + ' per miss' : (t.lose ?? e.taskLose) + ' lose', 'r'], [(t.steps ? '3 rounds, ~' : '~') + t.secs + ' s' + (t.steps ? ' each' : ''), 't']]) +
      (inv.double && !quick ? `<p class="rc-perk">${ML.icon('double')}Double is ready: a win pays twice.</p>` : '') +
      ML.btn('Play', 'kitGo', '', 'go') +
      `<button class="link rc-later" data-act="close">Not now</button>`,
      ctx.region, 'room');
    ML.act.kitGo = () => ctx.play();
  };

  // Speed-round pay per right and wrong card. A task may set its own (recharge pays more and never takes).
  kit.pay = t => [t.perRight ?? E().quickRight, t.perWrong ?? E().quickWrong];

  /* ---------- stage: the full-screen play area (Cabinet frame, css/play.css) ----------
     Intro and result cards stay in the bottom sheet; only play takes the whole screen.
     opts.mode: 'cabinet' (default), 'viewer' (film edge to edge, HUD floats) or 'split' (two stacked panes). */
  let stageId = 0, cur = null;
  kit.stage = (ctx, html, opts = {}) => {
    const id = ++stageId, pl = ML.$('play'), mode = opts.mode || ctx.task.mode || 'cabinet';
    ML.closeSheet();
    cur = ctx;
    pl.className = 'play z' + (ctx.region + 1) + ' m-' + mode;
    pl.innerHTML = `<div class="pl-marq" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="pl-hud"><button class="pl-quit" data-act="kitQuit" aria-label="Quit this game">
        <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <b>${ML.esc(ctx.task.name)}</b><span class="stg-info" id="stg-info"></span></div>
      <div class="stg-time"><i id="stg-time"></i></div>
      <div class="stage pl-body" id="stage-${id}">${html}</div>`;
    pl.hidden = false;
    return ML.$('stage-' + id);
  };
  // Close the play screen (before the result card, or on quit).
  // Cleanups registered with kit.onEnd run once when the stage closes (quit or result).
  let ends = [];
  kit.onEnd = f => ends.push(f);
  kit.endStage = () => { const pl = ML.$('play'); ends.forEach(f => { try { f(); } catch (e) {} }); ends = []; pl.hidden = true; pl.innerHTML = ''; };
  // Quit: confirm in a sheet over the game; quitting counts as a loss.
  ML.act.kitQuit = () => {
    ML.sheet(ML.head('task', 'Paused', 'Quit this game?') + '<p>Quitting counts as a loss.</p>' +
      ML.btn('Keep playing', 'close', '', 'go') + ML.btn('Quit', 'kitQuitYes', '', 'alt center'), cur ? cur.region : null, 'room');
  };
  ML.act.kitQuitYes = () => { const ctx = cur; kit.endStage(); if (ctx) kit.result(ctx, {right: 0, total: 1, label: 'You quit this round'}); };
  kit.info = text => { const el = ML.$('stg-info'); if (el) el.textContent = text; };
  // Still on screen? Timers stop when the stage is gone.
  kit.alive = el => el && el.isConnected;

  /* Countdown bar under the stage title. Returns stop(). onEnd runs once when time is up. */
  kit.timer = (root, secs, onEnd) => {
    const bar = ML.$('stg-time'), t0 = performance.now();
    if (bar) bar.parentNode.classList.add('on');
    let on = true;
    const tick = now => {
      if (!on || !kit.alive(root)) return;
      const f = Math.min(1, (now - t0) / (secs * 1000));
      if (bar) { bar.style.transform = `scaleX(${1 - f})`; bar.classList.toggle('low', f > .75); }
      if (f >= 1) { on = false; onEnd(); } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { on = false; };
  };

  /* Pointer drag. h: {start(ev), move(dx, dy, ev), end(dx, dy, ev)} */
  kit.drag = (el, h) => {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return;
      const x0 = ev.clientX, y0 = ev.clientY;
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      h.start && h.start(ev);
      const mv = e => h.move && h.move(e.clientX - x0, e.clientY - y0, e);
      const up = e => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); h.end && h.end(e.clientX - x0, e.clientY - y0, e); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  };

  /* A short line that pops up over the stage: "+1", "Streak 3", "Missed". */
  kit.pop = (root, text, cls = '') => {
    const d = document.createElement('div');
    d.className = 'pop ' + cls; d.textContent = text;
    root.appendChild(d); setTimeout(() => d.remove(), 900);
  };

  /* Confetti in the four world colors. Transform and opacity only; hidden when motion is reduced. */
  kit.burst = (root, n = 22) => {
    const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
      box.innerHTML += `<i class="z${1 + i % 4}" style="--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 40}px;--r:${Math.random() * 540 - 270}deg;animation-delay:${Math.random() * 80}ms"></i>`;
    }
    root.appendChild(box); setTimeout(() => box.remove(), 1400);
  };

  /* Stand-in chest film (SVG, viewBox 200 x 220) until real images exist. Used by the newer image games.
     o: {air: 'l'|'r' collapsed lung on that side of the screen, big, faint (0-1), tube: 'l'|'r', phi, crop, flip, knee,
         dim (exposure 0-1), heat: {x, y, r} model heatmap, label} */
  let filmId = 0;
  kit.LUNG = {l: 58, r: 142};
  kit.air = o => { const s = o.air === 'l' ? -1 : 1, cx = kit.LUNG[o.air] + s * (o.big ? 16 : 24); return {cx, cy: o.big ? 100 : 72, rx: o.big ? 30 : 18, ry: o.big ? 80 : 44}; };
  kit.film = (o = {}) => {
    const id = 'fm' + (++filmId);
    if (o.knee) return `<svg class="fm" viewBox="0 0 200 220" aria-hidden="true"><rect class="fm-bg" width="200" height="220"/>
      <path class="fm-bone" d="M78 0v80q-8 14 4 26h36q12-12 4-26V0zM80 220v-86q-6-12 6-20h28q12 8 6 20v86z"/><ellipse class="fm-bone" cx="100" cy="112" rx="12" ry="7"/>
      <text class="fm-tx" x="12" y="18">KNEE</text></svg>`;
    let air = '';
    if (o.air) {
      const a = kit.air(o), cx = kit.LUNG[o.air];
      air = `<clipPath id="${id}"><ellipse cx="${cx}" cy="120" rx="36" ry="80"/></clipPath>
        <g clip-path="url(#${id})" style="opacity:${1 - (o.faint || 0) * .7}"><ellipse class="fm-air" cx="${a.cx}" cy="${a.cy}" rx="${a.rx}" ry="${a.ry}"/>
        <ellipse class="fm-edge" cx="${a.cx}" cy="${a.cy}" rx="${a.rx}" ry="${a.ry}"/></g>`;
    }
    const tube = o.tube ? `<path class="fm-tube" d="${o.tube === 'r' ? 'M200 206Q168 170 160 70' : 'M0 206Q32 170 40 70'}"/>` : '';
    const heat = o.heat ? `<radialGradient id="${id}h"><stop offset="0" stop-color="#ff3b2f" stop-opacity=".85"/><stop offset=".55" stop-color="#ffb300" stop-opacity=".45"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient>
      <circle class="fm-heat" cx="${o.heat.x}" cy="${o.heat.y}" r="${o.heat.r || 34}" fill="url(#${id}h)"/>` : '';
    return `<svg class="fm" viewBox="0 0 200 220" aria-hidden="true"><rect class="fm-bg" width="200" height="220"/>
      <g style="opacity:${o.dim ?? 1}" ${o.flip ? 'transform="rotate(180 100 110)"' : ''}><path class="fm-body" d="M14 220V70q4-44 86-50q82 6 86 50v150z"/>
      <ellipse class="fm-lung" cx="58" cy="120" rx="36" ry="80"/><ellipse class="fm-lung" cx="142" cy="120" rx="36" ry="80"/>
      <path class="fm-ribs" d="M30 60q70-30 140 0M26 90q74-30 148 0M24 120q76-30 152 0M26 150q74-30 148 0M32 180q68-26 136 0"/>
      ${air}<rect class="fm-heart" x="82" y="110" width="44" height="70" rx="22"/>${tube}</g>
      ${o.crop ? '<rect class="fm-crop" width="200" height="74"/>' : ''}${heat}
      ${o.phi ? '<text class="fm-phi" x="10" y="208">DOE, JANE  03/14/62</text>' : ''}
      <text class="fm-tx" x="186" y="18" text-anchor="end">${o.flip ? '' : 'L'}</text>${o.label ? `<text class="fm-tx" x="10" y="18">${ML.esc(o.label)}</text>` : ''}</svg>`;
  };

  const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`;

  /* ---------- result card ----------
     r: {right, total, label (optional), misses: [why...]} */
  kit.result = (ctx, r) => {
    const t = ctx.task, e = E(), quick = t.type === 'quick', inv = ML.st.inv;
    const ratio = r.total ? r.right / r.total : 0, won = ratio >= (t.pass || .6);
    const stars = r.stars ?? (ratio >= .95 ? 3 : ratio >= .75 ? 2 : ratio >= .5 ? 1 : 0);
    const pay = kit.pay(t);
    let gain = quick ? r.right * pay[0] + (r.total - r.right) * pay[1] : won ? (t.win ?? e.taskWin) : (t.lose ?? e.taskLose), doubled = false;
    if (won && !quick && inv.double) { inv.double--; gain *= 2; doubled = true; ML.save(); }
    won ? ML.fx.win() : ML.fx.lose();
    kit.endStage();
    const miss = (r.misses || []).filter(Boolean).slice(0, 2);
    ML.sheet(`<div class="rs ${won ? 'won' : 'lost'}">
      <div class="stars">${[0, 1, 2].map(i => star(i < stars)).join('')}</div>
      <h2 class="rs-h">${['Oops', 'Close one', 'Nice', 'Perfect'][stars]}</h2>
      <p class="rs-n">${r.label || `${r.right} of ${r.total} right`}</p>
      ${ML.loot([[ML.signed(gain) + ' Compute', gain >= 0 ? 'g' : 'r']].concat(doubled ? [['Double used', 'i']] : []))}
      <div class="note"><b>Takeaway.</b> ${ML.esc(t.learn || '')}</div>
      ${miss.length ? `<ul class="rs-miss">${miss.map(m => `<li>${ML.esc(m)}</li>`).join('')}</ul>` : ''}
      ${!won && inv.retry ? ML.btn(`${ML.icon('retry')} Use a Retry (${inv.retry} left)`, 'kitRetry', '', 'alt center') : ''}
      ${ML.btn('Continue', 'kitDone', '', 'go')}</div>`, ctx.region, 'room');
    ML.$('ov').dataset.lock = '1';
    if (won) kit.burst(ML.$('sheet').querySelector('.rs'));
    ML.act.kitDone = () => ctx.done(gain, won);
    ML.act.kitRetry = () => { inv.retry--; ML.save(); ctx.play(); };
  };
})();
