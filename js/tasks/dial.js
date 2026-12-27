/* Step size (learning rate): set the slider, press Go, and the ball takes up to 6 steps down a valley.
   It must settle at the bottom without flying out. 3 valleys, each a different steepness. */
ML.tasks.dial = {
  valleys: [1, 1.5, .7], steps: 6,
  run(ctx) {
    let round = 0, right = 0, lr = .5, busy = false;
    const misses = [], W = 300, H = 170;
    const root = ML.kit.stage(ctx, `<svg class="dl-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="valley" id="dl-v"/><g id="dl-trail"></g><circle class="ball" id="dl-ball" r="9"/></svg>
      <div class="sl" id="dl-sl"><div class="sl-track"><i id="dl-fill"></i></div><span class="sl-thumb" id="dl-th"></span></div>
      <div class="sl-ends"><span>tiny steps</span><b id="dl-lr"></b><span>huge steps</span></div>
      <p class="sw-why" id="dl-msg" aria-live="polite"></p>${ML.btn('Go', 'dlGo', '', 'go')}`);
    let a = 1;
    // Valley f(u) = a * u^2 for u in [-1.3, 1.3]; screen x = 150 + u * 110.
    const sx = u => 150 + u * 110, sy = u => 18 + Math.min(1.9, a * u * u) / 1.9 * 140;
    const setLr = v => { lr = Math.max(.02, Math.min(1.2, v)); const p = lr / 1.2; ML.$('dl-fill').style.transform = `scaleX(${p})`; ML.$('dl-th').style.left = p * 100 + '%'; ML.$('dl-lr').textContent = 'step ' + lr.toFixed(2); };
    const place = u => { const b = ML.$('dl-ball'); b.setAttribute('cx', sx(u)); b.setAttribute('cy', sy(u) - 9); };
    const setup = () => {
      a = this.valleys[round]; let d = '';
      for (let u = -1.3; u <= 1.31; u += .05) d += (d ? 'L' : 'M') + sx(u).toFixed(1) + ' ' + sy(u).toFixed(1);
      ML.$('dl-v').setAttribute('d', d); ML.$('dl-trail').innerHTML = ''; place(-1); ML.$('dl-msg').textContent = '';
      ML.kit.info(`Valley ${round + 1} / ${this.valleys.length}`); busy = false;
    };
    const sl = ML.$('dl-sl'), fromX = e => { const r = sl.getBoundingClientRect(); setLr((e.clientX - r.left) / r.width * 1.2); };
    sl.addEventListener('pointerdown', e => { if (busy) return; fromX(e); });
    ML.kit.drag(sl, {move: (dx, dy, e) => !busy && fromX(e)});
    ML.act.dlGo = () => {
      if (busy) return; busy = true;
      let u = -1, k = 0;
      const step = () => {
        if (!ML.kit.alive(root)) return;
        const nu = u - lr * 2 * a * u;           // one gradient step
        ML.$('dl-trail').innerHTML += `<line x1="${sx(u)}" y1="${sy(u) - 9}" x2="${sx(Math.max(-1.3, Math.min(1.3, nu)))}" y2="${sy(Math.max(-1.3, Math.min(1.3, nu))) - 9}"/>`;
        u = nu; k++; place(Math.max(-1.3, Math.min(1.3, u))); ML.fx.play('tap');
        const out = Math.abs(u) > 1.3, settled = Math.abs(u) < .08;
        if (out || settled || k >= this.steps) {
          const m = settled ? 'Settled at the bottom.' : out ? 'Steps too big: it bounced out of the valley.' : 'Steps too small: still crawling.';
          ML.$('dl-msg').textContent = m;
          if (settled) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Settled', 'g'); } else { misses.push(m); ML.fx.play('bump'); ML.kit.pop(root, out ? 'Flew out' : 'Too slow', 'r'); }
          round++;
          return setTimeout(() => { if (!ML.kit.alive(root)) return; round < this.valleys.length ? setup() : ML.kit.result(ctx, {right, total: this.valleys.length, misses}); }, 1300);
        }
        setTimeout(step, 380);
      };
      setTimeout(step, 150);
    };
    setLr(.1); setup();
  }
};
