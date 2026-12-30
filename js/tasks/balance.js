/* Balance: films keep landing on a seesaw, most of them negative. Tap a side to add a film there
   and keep the beam level until time runs out. Time spent level is the score.
   task: {secs, skew: share of incoming films that are negative} */
ML.tasks.balance = {
  run(ctx) {
    const t = ctx.task, secs = t.secs || 20, skew = t.skew || .75;
    let tilt = 0, level = 0, total = 0, next = .4, over = false, last = 0;
    const root = ML.kit.stage(ctx, `<div class="bl-box"><div class="bl-beam" id="bl-beam"><span class="bl-pan l" id="bl-l">Collapsed lung</span><span class="bl-pan r" id="bl-r">Normal</span></div>
        <i class="bl-pivot"></i><span class="bl-flag" id="bl-flag">Level</span></div>
      <div class="sw-sides"><button class="sw-btn" id="bl-a">+ Collapsed lung</button><button class="sw-btn" id="bl-b">+ Normal</button></div>
      <p class="sw-why" id="bl-msg" aria-live="polite">Most films are normal. Keep the batch balanced.</p>`);
    const beam = ML.$('bl-beam'), flag = ML.$('bl-flag');
    const add = (side, who) => {
      tilt += side * .18; if (!who) ML.fx.play('tap');
      const pan = ML.$(side < 0 ? 'bl-l' : 'bl-r'); pan.classList.remove('hit'); void pan.offsetWidth; pan.classList.add('hit');
    };
    ML.$('bl-a').addEventListener('pointerdown', e => { e.preventDefault(); if (!over) add(-1); });
    ML.$('bl-b').addEventListener('pointerdown', e => { e.preventDefault(); if (!over) add(1); });
    const tick = now => {
      if (over || !ML.kit.alive(root)) return;
      const dt = last ? (now - last) / 1000 : 0, s = (performance.now() - t0) / 1000; last = now;
      if (s > next) { add(Math.random() < skew ? 1 : -1, 1); next = s + .55 - s / secs * .2; }
      tilt = Math.max(-1, Math.min(1, tilt * (1 - dt * .15)));
      const ok = Math.abs(tilt) < .2; total += dt; if (ok) level += dt;
      beam.style.transform = `rotate(${tilt * 18}deg)`;
      flag.textContent = ok ? 'Level' : tilt > 0 ? 'Too many normal' : 'Too many collapsed';
      flag.classList.toggle('off', !ok);
      ML.kit.info(Math.round(level / Math.max(total, .01) * 100) + '% level');
      requestAnimationFrame(tick);
    };
    const t0 = performance.now();
    ML.kit.timer(root, secs, () => {
      over = true; const f = level / Math.max(total, .01);
      ML.kit.result(ctx, {right: Math.round(f * 10), total: 10, label: `Level ${Math.round(f * 100)}% of the time`,
        misses: [f < .6 ? 'When most films are normal, a model can score well by always saying "normal". Balance the batches or weight the rare class.' : '']});
    });
    requestAnimationFrame(tick);
  }
};
