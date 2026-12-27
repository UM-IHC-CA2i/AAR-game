/* Stop the training: two error lines draw across a chart. Tap STOP at the practice-test line's low point. 3 rounds. */
ML.tasks.stop = {
  rounds: 3, secs: 5,
  run(ctx) {
    const W = 300, H = 160, N = 120;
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
      for (let i = 0; i <= N; i++) { const u = i / N; trn.push(.85 * Math.exp(-3.2 * u) + .04); val.push(.7 * Math.exp(-4 * u) + .18 + c * Math.max(0, u - m) ** 2); }
      best = val.indexOf(Math.min(...val));
      ['st-trn', 'st-val'].forEach(k => ML.$(k).setAttribute('points', ''));
      ML.$('st-best').setAttribute('width', 0); ML.$('st-mk').style.opacity = 0; ML.$('st-msg').textContent = '';
      ML.kit.info(`Round ${round + 1} / ${this.rounds}`);
      x = 0; on = true; const t0 = performance.now();
      const tick = now => {
        if (!on || !ML.kit.alive(root)) return;
        x = Math.min(N, Math.round((now - t0) / (this.secs * 1000) * N));
        const pts = a => a.slice(0, x + 1).map((v, i) => px(i) + ',' + py(v)).join(' ');
        ML.$('st-trn').setAttribute('points', pts(trn)); ML.$('st-val').setAttribute('points', pts(val));
        if (x >= N) score(); else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const score = () => {
      if (!on) return; on = false;
      const w = 12, ok = Math.abs(x - best) <= w, b = ML.$('st-best');
      b.setAttribute('x', px(best - w)); b.setAttribute('width', px(best + w) - px(best - w));
      const mk = ML.$('st-mk'); mk.setAttribute('x1', px(x)); mk.setAttribute('x2', px(x)); mk.style.opacity = 1;
      const m = ok ? 'Stopped at the low point.' : x < best ? 'Too early: it could still learn more.' : 'Too late: the practice-test error was already rising (overfitting).';
      ML.$('st-msg').textContent = m;
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Perfect stop', 'g'); } else { misses.push(m); ML.fx.play('bump'); ML.kit.pop(root, x < best ? 'Too early' : 'Too late', 'r'); }
      round++;
      setTimeout(() => { if (!ML.kit.alive(root)) return; round < this.rounds ? setup() : ML.kit.result(ctx, {right, total: this.rounds, misses}); }, 1500);
    };
    ML.act.stStop = () => score();
    setup();
  }
};
