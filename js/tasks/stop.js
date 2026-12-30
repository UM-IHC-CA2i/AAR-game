/* Stop the training: two error lines draw across a chart. Tap STOP at the practice-test line's low point.
   task: {rounds (3), speed (seconds per run, 5), noise (wiggle on the lines, 0)}. Later runs get faster when noise is on. */
ML.tasks.stop = {
  rounds: 3, secs: 5,
  run(ctx) {
    const t = ctx.task, rounds = t.rounds || this.rounds, noise = t.noise || 0, W = 300, H = 160, N = 120;
    let round = 0, right = 0, x = 0, on = false, best = 0, val = [], trn = [];
    const misses = [];
    const root = ML.kit.stage(ctx, `<svg class="st-chart" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <path class="ax" d="M10 6V150H296"/><rect class="best" id="st-best" y="6" height="144" width="0"/>
        <polyline class="trn" id="st-trn"/><polyline class="val" id="st-val"/><line class="mk" id="st-mk" y1="6" y2="150"/></svg>
      <div class="st-key"><span class="trn">Training error</span><span class="val">Practice-test error</span></div>
      <p class="sw-why" id="st-msg" aria-live="polite"></p>${ML.btn('Stop', 'stStop', '', 'go')}`);
    const px = i => 10 + i / N * 286, py = v => 150 - v * 140;
    const setup = () => {
      const m = .35 + Math.random() * .3, c = 1.4 + Math.random();
      trn = []; val = [];
      const ph = Math.random() * 6, wig = i => noise * (Math.sin(i * .9 + ph) * .6 + Math.sin(i * .37 + ph * 2) * .4);
      const clean = [];
      for (let i = 0; i <= N; i++) { const u = i / N, v = .7 * Math.exp(-4 * u) + .18 + c * Math.max(0, u - m) ** 2; clean.push(v); trn.push(.85 * Math.exp(-3.2 * u) + .04 + wig(i) * .4); val.push(v + wig(i)); }
      // The target is the low point of the trend, not of a random wiggle.
      best = clean.indexOf(Math.min(...clean));
      ['st-trn', 'st-val'].forEach(k => ML.$(k).setAttribute('points', ''));
      ML.$('st-best').setAttribute('width', 0); ML.$('st-mk').style.opacity = 0; ML.$('st-msg').textContent = '';
      ML.kit.info(`Run ${round + 1} / ${rounds}`);
      x = 0; on = true; const t0 = performance.now(), secs = (t.speed || this.secs) * (noise ? 1 - round * .08 : 1);
      const tick = now => {
        if (!on || !ML.kit.alive(root)) return;
        x = Math.min(N, Math.round((now - t0) / (secs * 1000) * N));
        const pts = a => a.slice(0, x + 1).map((v, i) => px(i) + ',' + py(v)).join(' ');
        ML.$('st-trn').setAttribute('points', pts(trn)); ML.$('st-val').setAttribute('points', pts(val));
        if (x >= N) score(); else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const score = () => {
      if (!on) return; on = false;
      const w = noise ? 14 : 12, ok = Math.abs(x - best) <= w, b = ML.$('st-best');
      b.setAttribute('x', px(best - w)); b.setAttribute('width', px(best + w) - px(best - w));
      const mk = ML.$('st-mk'); mk.setAttribute('x1', px(x)); mk.setAttribute('x2', px(x)); mk.style.opacity = 1;
      const m = ok ? 'Stopped at the low point.' : x < best ? 'Too early: it could still learn more.' : 'Too late: the practice-test error was already rising (overfitting).';
      ML.$('st-msg').textContent = m;
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Perfect stop', 'g'); } else { misses.push(m); ML.fx.play('bump'); ML.kit.pop(root, x < best ? 'Too early' : 'Too late', 'r'); }
      round++;
      setTimeout(() => { if (!ML.kit.alive(root)) return; round < rounds ? setup() : ML.kit.result(ctx, {right, total: rounds, misses}); }, 1500);
    };
    ML.act.stStop = () => score();
    setup();
  }
};
