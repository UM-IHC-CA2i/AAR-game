/* Shared parts for mini-games: intro card, play stage, result card, drag helper, timer.
   A mechanic (js/tasks/<play>.js) is ML.tasks[play] = {run(ctx)}: draw with ML.kit.stage(ctx, html),
   then call ML.kit.result(ctx, {right, total, misses}) when the round ends. */
(() => {
  const E = () => ML.econ();
  const VERB = {swipe: 'Swipe', tap: 'Tap', hold: 'Hold', drag: 'Drag', stop: 'Tap', dial: 'Slide', slider: 'Slide', catch: 'Drag', match: 'Flip'};
  const HOW = {swipe: 'left or right', tap: 'the right ones', hold: 'and let go', drag: 'into the box', stop: 'at the right moment', dial: 'then press Go', slider: 'to follow the band', catch: 'the tray', match: 'two at a time'};
  const kit = ML.kit = {};

  /* A small looping hand that acts out the gesture. Pure CSS motion (see css/games.css). */
  kit.hand = play => `<div class="hand g-${play}" aria-hidden="true"><i class="trail"></i><i class="tip"></i></div>`;

  /* ---------- intro card ---------- */
  kit.intro = ctx => {
    const t = ctx.task, e = E(), quick = t.type === 'quick', inv = ML.st.inv, pay = kit.pay(t);
    ML.sheet(
      ML.head(t.badge || (quick ? 'quick' : 'task'), t.ribbon || (quick ? 'Speed round' : 'Mini-game'), t.name) +
      `<p class="rc-blurb">${ML.esc(t.blurb)}</p>` +
      `<div class="rc-how">${kit.hand(t.play)}<div><b>${VERB[t.play] || 'Play'}</b><span>${HOW[t.play] || ''}</span></div></div>` +
      ML.loot([[quick ? ML.signed(pay[0]) + ' per card' : ML.signed(e.taskWin) + ' win', 'g'],
               quick && !pay[1] ? ['No loss on a miss', 't'] : [quick ? pay[1] + ' per miss' : e.taskLose + ' lose', 'r'], ['~' + t.secs + ' s', 't']]) +
      (inv.double && !quick ? `<p class="rc-perk">${ML.icon('double')}Double is ready: a win pays twice.</p>` : '') +
      ML.btn('Play', 'kitGo', '', 'go') +
      `<button class="link rc-later" data-act="close">Not now</button>`,
      ctx.region, 'room');
    ML.act.kitGo = () => ctx.play();
  };

  // Speed-round pay per right and wrong card. A task may set its own (recharge pays more and never takes).
  kit.pay = t => [t.perRight ?? E().quickRight, t.perWrong ?? E().quickWrong];

  /* ---------- stage: the play area inside the sheet ---------- */
  let stageId = 0;
  kit.stage = (ctx, html) => {
    const id = ++stageId;
    ML.sheet(`<div class="stage" id="stage-${id}"><div class="stg-top"><b>${ML.esc(ctx.task.name)}</b><span class="stg-info" id="stg-info"></span></div>
      <div class="stg-time"><i id="stg-time"></i></div>${html}</div>`, ctx.region, 'play');
    ML.$('ov').dataset.lock = '1';
    return ML.$('stage-' + id);
  };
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

  const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`;

  /* ---------- result card ----------
     r: {right, total, label (optional), misses: [why...]} */
  kit.result = (ctx, r) => {
    const t = ctx.task, e = E(), quick = t.type === 'quick', inv = ML.st.inv;
    const ratio = r.total ? r.right / r.total : 0, won = ratio >= (t.pass || .6);
    const stars = ratio >= .95 ? 3 : ratio >= .75 ? 2 : ratio >= .5 ? 1 : 0;
    const pay = kit.pay(t);
    let gain = quick ? r.right * pay[0] + (r.total - r.right) * pay[1] : won ? e.taskWin : e.taskLose, doubled = false;
    if (won && !quick && inv.double) { inv.double--; gain *= 2; doubled = true; ML.save(); }
    won ? ML.fx.win() : ML.fx.lose();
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
